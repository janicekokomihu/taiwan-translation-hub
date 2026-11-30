"use server"; // 只在伺服器上執行

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { POST_BUCKET, isOwnImagePath } from "@/lib/media";
import { normalizeTags } from "@/lib/tags";

/** 共用：確認已登入，否則送去登入頁 */
async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

function refresh(factId?: number) {
  revalidatePath("/fun-facts");
  revalidatePath("/for-you");
  if (factId) revalidatePath(`/fun-facts/${factId}`);
}

// ─────────── 發表 Fun Fact ───────────

export type NewFactInput = {
  category: string;
  title: string;
  body: string;
  tags: string;
  imagePath: string | null; // 瀏覽器已上傳好的圖片路徑
  imageAlt: string;
};
export type NewFactResult = { ok: false; field?: "category" | "title" | "body" | "image_alt"; reason: "invalid" | "failed" | "needs-migration" };

export async function createFact(input: NewFactInput): Promise<NewFactResult> {
  const user = await requireUser();

  const title = input.title.trim();
  const body = input.body.trim();
  const imageAlt = input.imageAlt.trim();

  // 伺服器端檢查（跟資料庫的規則一致）
  if (!/^[a-z0-9-]{2,32}$/.test(input.category)) return { ok: false, field: "category", reason: "invalid" };
  if (title.length < 3 || title.length > 120) return { ok: false, field: "title", reason: "invalid" };
  if (body.length < 1 || body.length > 2000) return { ok: false, field: "body", reason: "invalid" };
  if (input.imagePath && !isOwnImagePath(input.imagePath, user.id)) return { ok: false, reason: "invalid" };
  // 有圖片就一定要有文字描述：讓看不到圖的人（螢幕閱讀器使用者）也知道圖裡有什麼
  if (input.imagePath && (imageAlt.length < 1 || imageAlt.length > 200)) return { ok: false, field: "image_alt", reason: "invalid" };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("fun_facts")
    .insert({
      category_slug: input.category,
      title,
      body,
      tags: normalizeTags(input.tags),
      image_path: input.imagePath,
      image_alt: input.imagePath ? imageAlt : null,
    })
    .select("id")
    .single();

  if (error) {
    console.error("createFact:", error.message);
    // 存不進去就把剛上傳的圖清掉，避免變成沒人用的檔案
    if (input.imagePath) await supabase.storage.from(POST_BUCKET).remove([input.imagePath]);
    const missing = /could not find the table|does not exist/i.test(error.message) || ["42P01", "PGRST205"].includes(error.code);
    return { ok: false, reason: missing ? "needs-migration" : "failed" };
  }

  refresh();
  redirect(`/fun-facts/${data.id}`); // 發表成功，直接帶去看自己的貼文
}

// ─────────── 按讚／收回讚 ───────────

export async function toggleLike(factId: number, like: boolean) {
  const user = await requireUser();
  const supabase = await createClient();
  if (like) {
    const { error } = await supabase.from("likes").insert({ fun_fact_id: factId });
    if (error && error.code !== "23505") console.error("like:", error.message); // 23505 = 已經按過了，忽略
  } else {
    await supabase.from("likes").delete().eq("fun_fact_id", factId).eq("user_id", user.id);
  }
  refresh(factId);
}

// ─────────── 回覆 ───────────

export type ReplyState = { status: "idle" | "sent" | "invalid" | "failed" };

export async function addReply(factId: number, _prev: ReplyState, formData: FormData): Promise<ReplyState> {
  await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (body.length < 1 || body.length > 1000) return { status: "invalid" };

  const supabase = await createClient();
  const { error } = await supabase.from("replies").insert({ fun_fact_id: factId, body });
  if (error) {
    console.error("addReply:", error.message);
    return { status: "failed" };
  }
  refresh(factId);
  return { status: "sent" };
}

// ─────────── 刪除貼文（作者本人或審閱者）───────────

export async function deleteFact(factId: number) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: fact } = await supabase.from("fun_facts").select("author_id, image_path").eq("id", factId).maybeSingle();
  if (!fact) redirect("/fun-facts");
  if (fact.author_id !== user.id && !can(user.role, "review")) redirect(`/fun-facts/${factId}`);

  const { error } = await supabase.from("fun_facts").delete().eq("id", factId);
  if (error) {
    console.error("deleteFact:", error.message);
    redirect(`/fun-facts/${factId}`);
  }
  if (fact.image_path) await supabase.storage.from(POST_BUCKET).remove([fact.image_path]);

  refresh();
  redirect("/fun-facts");
}

// ─────────── 審閱者：附出處、標記為已查證 ───────────

export type PromoteState = { status: "idle" | "done" | "invalid" | "forbidden" | "failed" };

export async function promoteFact(factId: number, _prev: PromoteState, formData: FormData): Promise<PromoteState> {
  const user = await requireUser();
  if (!can(user.role, "review")) return { status: "forbidden" };

  const source = String(formData.get("source") ?? "").trim();
  try {
    const url = new URL(source);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error();
  } catch {
    return { status: "invalid" };
  }

  const supabase = await createClient();
  // rpc：呼叫資料庫裡的函式 promote_fun_fact（它會再檢查一次你是不是審閱者）
  const { error } = await supabase.rpc("promote_fun_fact", { fact_id: factId, source });
  if (error) {
    console.error("promoteFact:", error.message);
    return { status: "failed" };
  }
  refresh(factId);
  return { status: "done" };
}

// ─────────── 審閱者：新增類別 ───────────

export type CategoryState = { status: "idle" | "done" | "invalid" | "exists" | "forbidden" | "failed" };

export async function addCategory(_prev: CategoryState, formData: FormData): Promise<CategoryState> {
  const user = await requireUser();
  if (!can(user.role, "manageCategories")) return { status: "forbidden" };

  const slug = String(formData.get("slug") ?? "").trim().toLowerCase();
  const name_en = String(formData.get("name_en") ?? "").trim();
  const name_zh = String(formData.get("name_zh") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "").trim() || "✨";

  if (!/^[a-z0-9-]{2,32}$/.test(slug) || !name_en || name_en.length > 40 || !name_zh || name_zh.length > 20 || emoji.length > 8) {
    return { status: "invalid" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({ slug, name_en, name_zh, emoji });
  if (error) {
    if (error.code === "23505") return { status: "exists" };
    console.error("addCategory:", error.message);
    return { status: "failed" };
  }
  refresh();
  revalidatePath("/fun-facts/categories");
  return { status: "done" };
}

// ─────────── For You：追蹤／取消追蹤類別 ───────────

export async function toggleFollow(slug: string, follow: boolean) {
  const user = await requireUser();
  if (!/^[a-z0-9-]{2,32}$/.test(slug)) return;
  const supabase = await createClient();
  if (follow) {
    const { error } = await supabase.from("category_follows").insert({ category_slug: slug });
    if (error && error.code !== "23505") console.error("follow:", error.message);
  } else {
    await supabase.from("category_follows").delete().eq("user_id", user.id).eq("category_slug", slug);
  }
  revalidatePath("/for-you");
}
