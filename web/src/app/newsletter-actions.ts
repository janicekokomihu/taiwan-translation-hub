"use server"; // 只在伺服器上執行

import { createClient } from "@/lib/supabase/server";

export type SubscribeState = { status: "idle" | "done" | "invalid" | "failed" };

/** 訂閱電子報：把 Email 存進 Supabase 的 newsletter_subscribers 資料表 */
export async function subscribe(_prev: SubscribeState, formData: FormData): Promise<SubscribeState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  // 伺服器端也要檢查格式：永遠不要只相信瀏覽器傳來的資料
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "invalid" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("newsletter_subscribers").insert({ email });

  // 23505 = 「這個 Email 已經存在」。回傳跟成功一樣的結果，
  // 這樣別人就無法用這個表單探測某個 Email 有沒有訂閱（保護隱私）
  if (error && error.code !== "23505") {
    console.error("subscribe failed:", error.message);
    return { status: "failed" };
  }
  return { status: "done" };
}
