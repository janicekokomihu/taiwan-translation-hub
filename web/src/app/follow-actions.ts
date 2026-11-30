"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** 追蹤／取消追蹤一位作者 */
export async function toggleAuthorFollow(authorId: string, follow: boolean) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const me = data?.claims?.sub;
  if (!me) redirect("/login");
  if (!/^[0-9a-f-]{36}$/.test(authorId) || authorId === me) return; // 格式不對，或想追蹤自己

  if (follow) {
    const { error } = await supabase.from("author_follows").insert({ author_id: authorId });
    if (error && error.code !== "23505") console.error("follow author:", error.message); // 23505 = 已經追蹤了
  } else {
    await supabase.from("author_follows").delete().eq("follower_id", me).eq("author_id", authorId);
  }

  revalidatePath(`/people/${authorId}`);
  revalidatePath("/following");
  revalidatePath("/for-you");
  revalidatePath("/account");
}
