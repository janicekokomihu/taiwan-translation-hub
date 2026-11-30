import Link from "next/link";
import T from "./T";
import { createClient } from "@/lib/supabase/server";

/**
 * 依登入狀態顯示「登入」或「我的帳號」。
 * 它會讀 cookie（每位訪客都不同），所以使用時要包在 <Suspense> 裡，
 * 頁面其他部分才能事先產生好、立刻顯示。
 */
export default async function AuthLink() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return data?.claims ? (
    <Link className="auth-link" href="/account"><T en="My Account" zh="我的帳號" /></Link>
  ) : (
    <Link className="auth-link" href="/login"><T en="Log in" zh="登入" /></Link>
  );
}
