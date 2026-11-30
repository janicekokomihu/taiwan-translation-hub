import "server-only"; // 保險：這個檔案只能在伺服器上用，若被瀏覽器端 import 會直接報錯

import { createClient } from "@/lib/supabase/server";
import { ROLES, type Role } from "@/lib/roles";

export type Profile = {
  id: string;
  displayName: string | null;
  role: Role;
  bio: string | null;
  affiliation: string | null;
  website: string | null;
  avatarPath: string | null;
  coverPath: string | null;
};

export type CurrentUser = Profile & { email: string };

type Row = {
  display_name: string | null;
  role: string | null;
  bio?: string | null;
  affiliation?: string | null;
  website?: string | null;
  avatar_path?: string | null;
  cover_path?: string | null;
};

const FULL = "display_name, role, bio, affiliation, website, avatar_path, cover_path";
const BASIC = "display_name, role"; // Migration 4 還沒執行時的退路

/** 讀一位使用者的公開資料。查不到回傳 null */
export async function getProfile(id: string): Promise<Profile | null> {
  const supabase = await createClient();

  let { data, error } = await supabase.from("profiles").select(FULL).eq("id", id).maybeSingle<Row>();
  // 42703 = 欄位不存在（還沒執行 Migration 4），改用基本欄位，網站不會因此壞掉
  if (error?.code === "42703") {
    ({ data, error } = await supabase.from("profiles").select(BASIC).eq("id", id).maybeSingle<Row>());
  }
  if (error) console.error("load profile failed:", error.message);
  if (!data) return null;

  return {
    id,
    displayName: data.display_name ?? null,
    role: ROLES.includes(data.role as Role) ? (data.role as Role) : "reader",
    bio: data.bio ?? null,
    affiliation: data.affiliation ?? null,
    website: data.website ?? null,
    avatarPath: data.avatar_path ?? null,
    coverPath: data.cover_path ?? null,
  };
}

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

  const profile = await getProfile(claims.sub);

  return {
    // 資料庫還沒設定好或查不到時，先當作「讀者」，網站不會因此壞掉
    ...(profile ?? { id: claims.sub, displayName: null, role: "reader", bio: null, affiliation: null, website: null, avatarPath: null, coverPath: null }),
    email: typeof claims.email === "string" ? claims.email : "",
  };
}
