"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** 登出：清掉登入憑證，回到首頁 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export type NameState = { status: "idle" | "saved" | "invalid" | "failed" };

/** 更新自己的顯示名稱（資料庫的 RLS 規則確保只能改自己的、而且只能改名稱） */
export async function updateDisplayName(_prev: NameState, formData: FormData): Promise<NameState> {
  const name = String(formData.get("display_name") ?? "").trim();
  if (name.length < 1 || name.length > 40) return { status: "invalid" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase.from("profiles").update({ display_name: name }).eq("id", userId);
  if (error) {
    console.error("update display_name failed:", error.message);
    return { status: "failed" };
  }

  revalidatePath("/account"); // 讓帳號頁重新讀取最新資料
  return { status: "saved" };
}
