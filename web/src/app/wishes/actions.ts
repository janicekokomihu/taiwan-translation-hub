"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

function refresh() {
  revalidatePath("/wishes");
  revalidatePath("/articles");
}

// ─────────── 許願（提問）───────────

export type WishState = { status: "idle" | "sent" | "invalid" | "failed" | "needs-migration" };

export async function createWish(_prev: WishState, formData: FormData): Promise<WishState> {
  await requireUser();
  const question = String(formData.get("question") ?? "").trim();
  const details = String(formData.get("details") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  if (question.length < 5 || question.length > 140 || details.length > 1000) return { status: "invalid" };
  if (category && !/^[a-z0-9-]{2,32}$/.test(category)) return { status: "invalid" };

  const supabase = await createClient();
  const { error } = await supabase.from("wishes").insert({ question, details: details || null, category_slug: category || null });
  if (error) {
    console.error("createWish:", error.message);
    const missing = /could not find the table|does not exist/i.test(error.message) || ["42P01", "PGRST205"].includes(error.code);
    return { status: missing ? "needs-migration" : "failed" };
  }
  refresh();
  return { status: "sent" };
}

// ─────────── 「我也想知道」投票 ───────────

export async function toggleWishVote(wishId: number, vote: boolean) {
  const user = await requireUser();
  const supabase = await createClient();
  if (vote) {
    const { error } = await supabase.from("wish_votes").insert({ wish_id: wishId });
    if (error && error.code !== "23505") console.error("vote:", error.message);
  } else {
    await supabase.from("wish_votes").delete().eq("wish_id", wishId).eq("user_id", user.id);
  }
  refresh();
}

// ─────────── 認領／放棄（主筆以上；資料庫函式會再檢查一次）───────────

export async function claimWish(wishId: number) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("claim_wish", { wid: wishId });
  if (error) console.error("claimWish:", error.message);
  refresh();
}

export async function unclaimWish(wishId: number) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("unclaim_wish", { wid: wishId });
  if (error) console.error("unclaimWish:", error.message);
  refresh();
}

// ─────────── 刪除（提問者在未認領前，或審閱者）───────────

export async function deleteWish(wishId: number) {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("wishes").delete().eq("id", wishId);
  if (error) console.error("deleteWish:", error.message);
  refresh();
}
