import "server-only";

import { createClient } from "@/lib/supabase/server";
import { followingFilter, type Following } from "@/lib/following-filter";
import type { Category } from "@/lib/forum";

export type ArticleImage = { path: string; alt: string };

export type Article = {
  id: number;
  title: string;
  stance: string;
  body: string;
  tags: string[];
  sources: string[];
  createdAt: string;
  category: Category | null;
  author: { id: string; name: string | null; avatarPath: string | null; role: string | null } | null;
  images: ArticleImage[];
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
};

export type ArticleComment = {
  id: number;
  body: string;
  createdAt: string;
  author: { id: string; name: string | null; avatarPath: string | null } | null;
};

export type Result<T> = { ok: true; data: T } | { ok: false; needsMigration: boolean };

// 一次查出文章＋類別＋作者＋圖片＋按讚數＋留言數
const SELECT = `
  id, title, stance, body, tags, sources, created_at,
  category:categories ( slug, name_en, name_zh, emoji ),
  author:profiles!articles_author_id_fkey ( id, display_name, avatar_path, role ),
  images:article_images ( path, alt, position ),
  article_likes ( count ),
  article_comments ( count )
`;

type Row = {
  id: number; title: string; stance: string; body: string; tags: string[] | null; sources: string[] | null; created_at: string;
  category: { slug: string; name_en: string; name_zh: string; emoji: string } | null;
  author: { id: string; display_name: string | null; avatar_path?: string | null; role?: string | null } | null;
  images: { path: string; alt: string; position: number }[] | null;
  article_likes: { count: number }[]; article_comments: { count: number }[];
};

function isMissingTable(error: { code?: string; message?: string } | null) {
  return !!error && (["42P01", "PGRST205", "PGRST200", "42703"].includes(error.code ?? "") || /could not find (the table|a relationship)/i.test(error.message ?? ""));
}

function toArticle(r: Row, liked: Set<number>): Article {
  return {
    id: r.id,
    title: r.title,
    stance: r.stance,
    body: r.body,
    tags: r.tags ?? [],
    sources: r.sources ?? [],
    createdAt: r.created_at,
    category: r.category ? { slug: r.category.slug, en: r.category.name_en, zh: r.category.name_zh, emoji: r.category.emoji } : null,
    author: r.author
      ? { id: r.author.id, name: r.author.display_name, avatarPath: r.author.avatar_path ?? null, role: r.author.role ?? null }
      : null,
    images: [...(r.images ?? [])].sort((a, b) => a.position - b.position).map(({ path, alt }) => ({ path, alt })),
    likeCount: r.article_likes?.[0]?.count ?? 0,
    commentCount: r.article_comments?.[0]?.count ?? 0,
    likedByMe: liked.has(r.id),
  };
}

async function myLikes(ids: number[], userId: string | null): Promise<Set<number>> {
  if (!userId || ids.length === 0) return new Set();
  const supabase = await createClient();
  const { data } = await supabase.from("article_likes").select("article_id").eq("user_id", userId).in("article_id", ids);
  return new Set((data ?? []).map((d: { article_id: number }) => d.article_id));
}

export async function listArticles(opts: { userId: string | null; category?: string; anyTags?: string[]; following?: Following; limit?: number }): Promise<Result<Article[]>> {
  const supabase = await createClient();
  let q = supabase.from("articles").select(SELECT).order("created_at", { ascending: false }).limit(opts.limit ?? 30);
  if (opts.category) q = q.eq("category_slug", opts.category);
  if (opts.anyTags?.length) q = q.overlaps("tags", opts.anyTags);
  if (opts.following) {
    const or = followingFilter(opts.following);
    if (!or) return { ok: true, data: [] }; // 什麼都沒追蹤
    q = q.or(or);
  }
  const { data, error } = await q.returns<Row[]>();
  if (error) {
    if (!isMissingTable(error)) console.error("listArticles:", error.message);
    return { ok: false, needsMigration: isMissingTable(error) };
  }
  const liked = await myLikes(data.map((r) => r.id), opts.userId);
  return { ok: true, data: data.map((r) => toArticle(r, liked)) };
}

export async function getArticle(id: number, userId: string | null): Promise<Result<{ article: Article; comments: ArticleComment[] } | null>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("articles").select(SELECT).eq("id", id).maybeSingle<Row>();
  if (error) {
    if (!isMissingTable(error)) console.error("getArticle:", error.message);
    return { ok: false, needsMigration: isMissingTable(error) };
  }
  if (!data) return { ok: true, data: null };

  const { data: rows } = await supabase
    .from("article_comments")
    .select("id, body, created_at, author:profiles!article_comments_author_id_fkey ( id, display_name, avatar_path )")
    .eq("article_id", id)
    .order("created_at")
    .returns<{ id: number; body: string; created_at: string; author: Row["author"] }[]>();

  const liked = await myLikes([id], userId);
  return {
    ok: true,
    data: {
      article: toArticle(data, liked),
      comments: (rows ?? []).map((c) => ({
        id: c.id,
        body: c.body,
        createdAt: c.created_at,
        author: c.author ? { id: c.author.id, name: c.author.display_name, avatarPath: c.author.avatar_path ?? null } : null,
      })),
    },
  };
}
