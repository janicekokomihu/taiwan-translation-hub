import "server-only";

import { createClient } from "@/lib/supabase/server";

/** 我追蹤的作者（沒登入或資料表還不存在時是空的） */
export async function getFollowedAuthors(userId: string | null): Promise<Set<string>> {
  if (!userId) return new Set();
  const supabase = await createClient();
  const { data } = await supabase.from("author_follows").select("author_id").eq("follower_id", userId);
  return new Set((data ?? []).map((d: { author_id: string }) => d.author_id));
}

/** 某位作者有幾個追蹤者（只有數字，不知道是誰） */
export async function getFollowerCount(authorId: string): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("follower_count", { author: authorId });
  if (error) return 0;
  return typeof data === "number" ? data : 0;
}

/** 我追蹤的作者，附上名字與頭像（帳號頁的「追蹤中」清單用） */
export async function getFollowedAuthorProfiles(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("author_follows")
    .select("author:profiles!author_follows_author_id_fkey ( id, display_name, avatar_path )")
    .eq("follower_id", userId)
    .order("created_at", { ascending: false })
    .returns<{ author: { id: string; display_name: string | null; avatar_path: string | null } | null }[]>();
  return (data ?? []).flatMap((d) => (d.author ? [{ id: d.author.id, name: d.author.display_name, avatarPath: d.author.avatar_path }] : []));
}
