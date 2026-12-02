"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type ApplyState = {
  status: "idle" | "sent" | "invalid" | "already" | "login" | "failed" | "needs-migration";
  field?: "topics" | "background" | "sample_url" | "sample_text";
};

const clean = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

/** 送出「申請成為主筆」。資料庫規則確保：只能用自己的名義、還不是主筆、同時只有一份審核中 */
export async function applyToWrite(_prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const topics = clean(formData.get("topics"));
  const background = clean(formData.get("background"));
  const sample_url = clean(formData.get("sample_url"));
  const sample_text = clean(formData.get("sample_text"));

  // 先在伺服器檢查一次，錯誤訊息比較清楚（資料庫還會再檢查）
  if (!topics || topics.length < 10 || topics.length > 500) return { status: "invalid", field: "topics" };
  if (!background || background.length < 10 || background.length > 1500) return { status: "invalid", field: "background" };
  if (sample_url && (!/^https?:\/\/\S+$/.test(sample_url) || sample_url.length > 500)) return { status: "invalid", field: "sample_url" };
  if (sample_text && sample_text.length > 3000) return { status: "invalid", field: "sample_text" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { status: "login" };

  const { error } = await supabase.from("writer_applications").insert({ topics, background, sample_url, sample_text });
  if (error) {
    if (error.code === "23505") return { status: "already" }; // 已經有一份審核中
    if (error.code === "42P01" || error.code === "PGRST205") return { status: "needs-migration" };
    if (error.code === "42501") return { status: "already" }; // RLS：已經是主筆以上
    return { status: "failed" };
  }
  revalidatePath("/contribute/apply");
  revalidatePath("/admin");
  return { status: "sent" };
}

/** 撤回自己「審核中」的申請 */
export async function withdrawApplication(id: number) {
  const supabase = await createClient();
  await supabase.from("writer_applications").delete().eq("id", id).eq("status", "pending");
  revalidatePath("/contribute/apply");
  revalidatePath("/admin");
}
