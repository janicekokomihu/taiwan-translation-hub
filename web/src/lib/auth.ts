import "server-only"; // 保險：這個檔案只能在伺服器上用，若被瀏覽器端 import 會直接報錯

import { createClient } from "@/lib/supabase/server";
import { ROLES, type Role } from "@/lib/roles";

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string | null;
  role: Role;
};

/**
 * Data Access Layer：全站問「現在是誰登入？什麼角色？」都呼叫這個函式。
 * 沒登入回傳 null。只回傳頁面需要的欄位，不把整包登入資料傳出去。
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();

  // getClaims() 會驗證登入憑證的簽章，確認不是偽造的
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("display_name, role")
    .eq("id", claims.sub)
    .maybeSingle();

  if (error) console.error("load profile failed:", error.message);

  // 資料庫還沒設定好或查不到時，先當作「讀者」，網站不會因此壞掉
  const role = ROLES.includes(profile?.role as Role) ? (profile!.role as Role) : "reader";

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    displayName: profile?.display_name ?? null,
    role,
  };
}
