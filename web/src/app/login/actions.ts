"use server"; // 這個檔案裡的函式只會在伺服器上執行，瀏覽器看不到程式碼內容

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";

export type LoginState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; code: "invalid" | "failed" };

/** 寄出登入驗證信（magic link） */
export async function sendMagicLink(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();

  // 先在伺服器檢查格式：永遠不要只相信瀏覽器傳來的資料
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: "error", code: "invalid" };
  }

  // 算出網站目前的網址（本機是 http://localhost:3000，上線後是正式網址）
  const origin = (await headers()).get("origin") ?? "http://localhost:3000";

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      // 使用者點信裡的連結後，會被帶到這裡完成登入
      emailRedirectTo: `${origin}/auth/callback?next=/account`,
    },
  });

  if (error) {
    console.error("signInWithOtp failed:", error.message); // 印在終端機，方便除錯
    return { status: "error", code: "failed" };
  }
  return { status: "sent", email };
}
