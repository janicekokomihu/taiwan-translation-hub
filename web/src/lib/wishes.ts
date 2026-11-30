import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/forum";

export type WishSort = "hot" | "top" | "new";

type Person = { id: string; name: string | null; avatarPath: string | null };

export type Wish = {
  id: number;
  question: string;
  details: string | null;
  category: Category | null;
  status: "open" | "claimed" | "answered";
  createdAt: string;
  asker: Person | null;
  claimer: Person | null;
  article: { id: number; title: string } | null;
  votes: number;
  votedByMe: boolean;
};

export type Result<T> = { ok: true; data: T } | { ok: false; needsMigration: boolean };

const SELECT = `
  id, question, details, status, created_at,
  category:categories ( slug, name_en, name_zh, emoji ),
  asker:profiles!wishes_author_id_fkey ( id, display_name, avatar_path ),
  claimer:profiles!wishes_claimed_by_fkey ( id, display_name, avatar_path ),
  article:articles ( id, title ),
  wish_votes ( count )
`;

type P = { id: string; display_name: string | null; avatar_path: string | null } | null;
type Row = {
  id: number; question: string; details: string | null; status: Wish["status"]; created_at: string;
  category: { slug: string; name_en: string; name_zh: string; emoji: string } | null;
  asker: P; claimer: P; article: { id: number; title: string } | null;
  wish_votes: { count: number }[];
};

const person = (p: P): Person | null => (p ? { id: p.id, name: p.display_name, avatarPath: p.avatar_path } : null);

function isMissing(error: { code?: string; message?: string } | null) {
  return !!error && (["42P01", "PGRST205", "PGRST200", "42703"].includes(error.code ?? "") || /could not find/i.test(error.message ?? ""));
}

/**
 * 熱門排序（類似 Hacker News 的公式）：分數 = (票數 + 1) ÷ (經過小時 + 2)^1.5
 * 票數越多分數越高，但時間越久分數慢慢下降 —— 新的好問題才有機會冒上來。
 */
export function hotScore(votes: number, createdAt: string, now: number) {
  const hours = Math.max(0, (now - new Date(createdAt).getTime()) / 36e5);
  return (votes + 1) / Math.pow(hours + 2, 1.5);
}

export async function listWishes(opts: { sort: WishSort; userId: string | null; now: number; limit?: number }): Promise<Result<Wish[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wishes")
    .select(SELECT)
    .order("created_at", { ascending: false })
    .limit(200)
    .returns<Row[]>();
  if (error) {
    if (!isMissing(error)) console.error("listWishes:", error.message);
    return { ok: false, needsMigration: isMissing(error) };
  }

  // 我投過票的願望
  let mine = new Set<number>();
  if (opts.userId && data.length) {
    const { data: v } = await supabase.from("wish_votes").select("wish_id").eq("user_id", opts.userId).in("wish_id", data.map((r) => r.id));
    mine = new Set((v ?? []).map((x: { wish_id: number }) => x.wish_id));
  }

  const wishes: Wish[] = data.map((r) => {
    // 已解答但文章被刪掉了 → 視為重新開放
    const status = r.status === "answered" && !r.article ? "open" : r.status;
    return {
      id: r.id,
      question: r.question,
      details: r.details,
      category: r.category ? { slug: r.category.slug, en: r.category.name_en, zh: r.category.name_zh, emoji: r.category.emoji } : null,
      status,
      createdAt: r.created_at,
      asker: person(r.asker),
      claimer: status === "open" ? null : person(r.claimer),
      article: r.article,
      votes: r.wish_votes?.[0]?.count ?? 0,
      votedByMe: mine.has(r.id),
    };
  });

  const sorted =
    opts.sort === "new" ? wishes
    : opts.sort === "top" ? [...wishes].sort((a, b) => b.votes - a.votes || b.createdAt.localeCompare(a.createdAt))
    : [...wishes].sort((a, b) => hotScore(b.votes, b.createdAt, opts.now) - hotScore(a.votes, a.createdAt, opts.now));

  return { ok: true, data: sorted.slice(0, opts.limit ?? 100) };
}

/** 撰寫頁用：讀一個願望的題目（從「我來寫」進來時，帶入標題） */
export async function getWish(id: number): Promise<{ id: number; question: string; status: Wish["status"]; claimedBy: string | null } | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("wishes").select("id, question, status, claimed_by").eq("id", id).maybeSingle();
  return data ? { id: data.id, question: data.question, status: data.status, claimedBy: data.claimed_by } : null;
}
