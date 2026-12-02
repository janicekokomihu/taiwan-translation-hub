import "server-only";

import { createClient } from "@/lib/supabase/server";
import { followingFilter, type Following } from "@/lib/following-filter";

// ─────────── 型別 ───────────

export type Category = { slug: string; en: string; zh: string; emoji: string };

export type Fact = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  status: "unverified" | "promoted";
  sourceUrl: string | null;
  imagePath: string | null;
  imageAlt: string | null;
  createdAt: string;
  category: Category | null;
  author: { id: string; name: string | null; avatarPath: string | null } | null;
  likeCount: number;
  replyCount: number;
  likedByMe: boolean;
};

export type Reply = {
  id: number;
  body: string;
  createdAt: string;
  author: { id: string; name: string | null; avatarPath: string | null } | null;
};

/** 查詢結果：成功、或「資料表還不存在（Migration 2 尚未執行）」 */
export type Result<T> = { ok: true; data: T } | { ok: false; needsMigration: boolean };

// ─────────── 內部工具 ───────────

// 一次查出貼文＋類別＋作者＋按讚數＋回覆數（Supabase 會依外鍵自動把相關資料表接起來）
const FACT_SELECT = `
  id, title, body, tags, status, source_url, image_path, image_alt, created_at, author_id,
  category:categories ( slug, name_en, name_zh, emoji ),
  author:profiles!fun_facts_author_id_fkey ( id, display_name, avatar_path ),
  likes ( count ),
  replies ( count )
`;

type Row = {
  id: number; title: string; body: string; tags: string[] | null; status: Fact["status"];
  source_url: string | null; image_path: string | null; image_alt: string | null; created_at: string;
  category: { slug: string; name_en: string; name_zh: string; emoji: string } | null;
  author: { id: string; display_name: string | null; avatar_path?: string | null } | null;
  likes: { count: number }[]; replies: { count: number }[];
};

function isMissingTable(error: { code?: string; message?: string } | null) {
  // 42P01 / PGRST205 = 資料表不存在；42703 = 欄位不存在
  return !!error && (["42P01", "PGRST205", "42703"].includes(error.code ?? "") || /could not find the table/i.test(error.message ?? ""));
}

function toFact(r: Row, liked: Set<number>): Fact {
  return {
    id: r.id,
    title: r.title,
    body: r.body,
    tags: r.tags ?? [],
    status: r.status,
    sourceUrl: r.source_url,
    imagePath: r.image_path,
    imageAlt: r.image_alt,
    createdAt: r.created_at,
    category: r.category ? { slug: r.category.slug, en: r.category.name_en, zh: r.category.name_zh, emoji: r.category.emoji } : null,
    author: r.author ? { id: r.author.id, name: r.author.display_name, avatarPath: r.author.avatar_path ?? null } : null,
    likeCount: r.likes?.[0]?.count ?? 0,
    replyCount: r.replies?.[0]?.count ?? 0,
    likedByMe: liked.has(r.id),
  };
}

/** 查「我」按過讚的貼文（沒登入就是空的） */
async function myLikes(ids: number[], userId: string | null): Promise<Set<number>> {
  if (!userId || ids.length === 0) return new Set();
  const supabase = await createClient();
  const { data } = await supabase.from("likes").select("fun_fact_id").eq("user_id", userId).in("fun_fact_id", ids);
  return new Set((data ?? []).map((d: { fun_fact_id: number }) => d.fun_fact_id));
}

// ─────────── 對外的查詢函式 ───────────

export async function getCategories(): Promise<Result<Category[]>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("slug, name_en, name_zh, emoji").order("sort");
  if (error) {
    if (!isMissingTable(error)) console.error("categories:", error.message);
    return { ok: false, needsMigration: isMissingTable(error) };
  }
  return { ok: true, data: data.map((c) => ({ slug: c.slug, en: c.name_en, zh: c.name_zh, emoji: c.emoji })) };
}

/** 論壇列表：可依類別或標籤篩選，最新的在前 */
export async function listFacts(opts: { category?: string; tag?: string; anyTags?: string[]; following?: Following; userId: string | null; limit?: number }): Promise<Result<Fact[]>> {
  const supabase = await createClient();
  let q = supabase.from("fun_facts").select(FACT_SELECT).order("created_at", { ascending: false }).limit(opts.limit ?? 60);
  if (opts.category) q = q.eq("category_slug", opts.category);
  if (opts.tag) q = q.contains("tags", [opts.tag]);
  if (opts.anyTags?.length) q = q.overlaps("tags", opts.anyTags); // 有其中任何一個標籤就算
  if (opts.following) {
    const or = followingFilter(opts.following);
    if (!or) return { ok: true, data: [] }; // 什麼都沒追蹤
    q = q.or(or);
  }

  const { data, error } = await q.returns<Row[]>();
  if (error) {
    if (!isMissingTable(error)) console.error("listFacts:", error.message);
    return { ok: false, needsMigration: isMissingTable(error) };
  }
  const liked = await myLikes(data.map((r) => r.id), opts.userId);
  return { ok: true, data: data.map((r) => toFact(r, liked)) };
}

/** 單篇貼文＋所有回覆 */
export async function getFact(id: number, userId: string | null): Promise<Result<{ fact: Fact; replies: Reply[] } | null>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("fun_facts").select(FACT_SELECT).eq("id", id).maybeSingle<Row>();
  if (error) {
    if (!isMissingTable(error)) console.error("getFact:", error.message);
    return { ok: false, needsMigration: isMissingTable(error) };
  }
  if (!data) return { ok: true, data: null };

  const { data: replyRows } = await supabase
    .from("replies")
    .select("id, body, created_at, author:profiles!replies_author_id_fkey ( id, display_name, avatar_path )")
    .eq("fun_fact_id", id)
    .order("created_at")
    .returns<{ id: number; body: string; created_at: string; author: Row["author"] }[]>();

  const liked = await myLikes([id], userId);
  return {
    ok: true,
    data: {
      fact: toFact(data, liked),
      replies: (replyRows ?? []).map((r) => ({
        id: r.id,
        body: r.body,
        createdAt: r.created_at,
        author: r.author ? { id: r.author.id, name: r.author.display_name, avatarPath: r.author.avatar_path ?? null } : null,
      })),
    },
  };
}

/** 我追蹤的類別（For You 的興趣設定） */
export async function getFollows(userId: string | null): Promise<Set<string>> {
  if (!userId) return new Set();
  const supabase = await createClient();
  const { data } = await supabase.from("category_follows").select("category_slug").eq("user_id", userId);
  return new Set((data ?? []).map((d: { category_slug: string }) => d.category_slug));
}

/**
 * For You 演算法：每篇貼文算一個分數，分數高的排前面。
 *   追蹤的作者    +15
 *   追蹤的類別    +10
 *   每個讚        +2
 *   每則回覆      +1
 *   新鮮度        最多 +12，隨時間遞減（剛發 ≈ 12，一天後 ≈ 0.5）
 *   已查證        +2（鼓勵大家找出處）
 * 沒登入的訪客沒有「追蹤」加分，看到的就是「熱門」排序。
 */
export function rankForYou(facts: Fact[], follows: Set<string>, now: number, followedAuthors: Set<string> = new Set()): Fact[] {
  const score = (f: Fact) => {
    const hours = Math.max(0, (now - new Date(f.createdAt).getTime()) / 36e5);
    return (
      (f.author && followedAuthors.has(f.author.id) ? 15 : 0) +
      (f.category && follows.has(f.category.slug) ? 10 : 0) +
      f.likeCount * 2 +
      f.replyCount +
      24 / (hours + 2) +
      (f.status === "promoted" ? 2 : 0)
    );
  };
  return [...facts].sort((a, b) => score(b) - score(a));
}
