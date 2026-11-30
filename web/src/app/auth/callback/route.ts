import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Route Handler：不是頁面，而是一個「只處理請求、不顯示畫面」的網址。
 * 使用者點了驗證信的連結後會來到這裡，網址帶著一組一次性的 code。
 * 我們拿 code 跟 Supabase 換成登入憑證（存進 cookie），再把人導向帳號頁。
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  // 只允許站內路徑（以 / 開頭），防止有人把使用者導到外部的惡意網站
  const next = searchParams.get("next") ?? "/account";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/account";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safeNext, origin));
    console.error("exchangeCodeForSession failed:", error.message);
  }

  return NextResponse.redirect(new URL("/login?error=link", origin));
}
