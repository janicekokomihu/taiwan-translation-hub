"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PROFILE_BUCKET, isOwnImagePath, type ImageKind } from "@/lib/media";

/** 登出（只登出這台裝置）：清掉登入憑證，回到首頁 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

/** 登出所有裝置：例如曾在公用電腦登入、忘了登出時使用 */
export async function signOutEverywhere() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/");
}

export type ProfileField = "display_name" | "bio" | "affiliation" | "website";
export type ProfileState = {
  status: "idle" | "saved" | "invalid" | "failed" | "needs-migration";
  field?: ProfileField; // 哪個欄位格式不對
};

/** 把空字串變成 null（資料庫裡「沒填」用 null 表示） */
function clean(v: FormDataEntryValue | null): string | null {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
}

/** 更新自己的公開資料。資料庫的 RLS 與欄位權限確保：只能改自己的、而且不能改角色 */
export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const display_name = clean(formData.get("display_name"));
  const bio = clean(formData.get("bio"));
  const affiliation = clean(formData.get("affiliation"));
  let website = clean(formData.get("website"));

  // 伺服器端檢查（永遠不要只相信瀏覽器傳來的資料）
  if (!display_name || display_name.length > 40) return { status: "invalid", field: "display_name" };
  if (bio && bio.length > 280) return { status: "invalid", field: "bio" };
  if (affiliation && affiliation.length > 80) return { status: "invalid", field: "affiliation" };
  if (website) {
    if (!/^https?:\/\//i.test(website)) website = `https://${website}`; // 方便使用者：沒打 https:// 就幫忙補上
    try {
      const url = new URL(website);
      if (!["http:", "https:"].includes(url.protocol) || website.length > 200) throw new Error();
      website = url.toString();
    } catch {
      return { status: "invalid", field: "website" };
    }
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase
    .from("profiles")
    .update({ display_name, bio, affiliation, website })
    .eq("id", userId);

  if (error) {
    console.error("update profile failed:", error.message);
    // 42703 = 欄位不存在；42501 = 沒有權限寫入這些欄位 → 都代表 Migration 4 還沒執行
    if (error.code === "42703" || error.code === "42501") return { status: "needs-migration" };
    return { status: "failed" };
  }

  revalidatePath("/account");
  revalidatePath(`/people/${userId}`);
  return { status: "saved" };
}

export type ImageResult = { ok: true } | { ok: false; reason: "invalid" | "needs-migration" | "failed" };

/**
 * 設定（或移除）頭像／封面。瀏覽器已經把圖片上傳到儲存空間，這裡只負責：
 * 1. 確認路徑在「自己的資料夾」裡  2. 寫進 profiles  3. 刪掉舊圖片，避免儲存空間堆滿用不到的檔案
 * path 傳 null 代表移除圖片。
 */
export async function setProfileImage(kind: ImageKind, path: string | null): Promise<ImageResult> {
  if (kind !== "avatar" && kind !== "cover") return { ok: false, reason: "invalid" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  if (path !== null && !isOwnImagePath(path, userId)) return { ok: false, reason: "invalid" };

  const column = kind === "avatar" ? "avatar_path" : "cover_path";

  // 先記下舊圖片的路徑，等新的存好再刪
  const { data: before } = await supabase.from("profiles").select(column).eq("id", userId).maybeSingle();
  const oldPath = (before as Record<string, string | null> | null)?.[column] ?? null;

  const { error } = await supabase.from("profiles").update({ [column]: path }).eq("id", userId);
  if (error) {
    console.error(`set ${column} failed:`, error.message);
    if (error.code === "42703" || error.code === "42501") return { ok: false, reason: "needs-migration" };
    return { ok: false, reason: "failed" };
  }

  if (oldPath && oldPath !== path && isOwnImagePath(oldPath, userId)) {
    const { error: rmError } = await supabase.storage.from(PROFILE_BUCKET).remove([oldPath]);
    if (rmError) console.error("remove old image failed:", rmError.message); // 刪不掉不影響使用，只記錄下來
  }

  revalidatePath("/account");
  revalidatePath("/account/settings");
  revalidatePath(`/people/${userId}`);
  return { ok: true };
}
