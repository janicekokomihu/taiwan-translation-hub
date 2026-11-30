"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { POST_BUCKET, isOwnImagePath } from "@/lib/media";
import { normalizeTags } from "@/lib/tags";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

function refresh(id?: number) {
  revalidatePath("/articles");
  if (id) revalidatePath(`/articles/${id}`);
}

// ─────────── 發表文章 ───────────

export type ArticleInput = {
  category: string;
  title: string;
  stance: string;
  body: string;
  tags: string;
  sources: string[];
  images: { path: string; alt: string }[]; // 瀏覽器已上傳好的圖片，依顯示順序
  wishId?: number | null; // 這篇文章是在回答「我想知道」裡的哪個願望
};

export type ArticleField = "category" | "title" | "stance" | "body" | "sources" | "images";
export type ArticleResult = { ok: false; field?: ArticleField; reason: "invalid" | "forbidden" | "failed" | "needs-migration" };

/** 把使用者貼的網址整理好；格式不對回傳 null */
function cleanUrl(raw: string): string | null {
  let s = raw.trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    return ["http:", "https:"].includes(u.protocol) && s.length <= 500 ? u.toString() : null;
  } catch {
    return null;
  }
}

export async function createArticle(input: ArticleInput): Promise<ArticleResult> {
  const user = await requireUser();
  const supabase = await createClient();
  const cleanupImages = () =>
    input.images.length ? supabase.storage.from(POST_BUCKET).remove(input.images.map((i) => i.path)) : Promise.resolve();

  // 權限：主筆以上（資料庫的 RLS 也會再擋一次）
  if (!can(user.role, "writeArticle")) {
    await cleanupImages();
    return { ok: false, reason: "forbidden" };
  }

  const title = input.title.trim();
  const stance = input.stance.trim();
  const body = input.body.trim();
  const sources = input.sources.map(cleanUrl);

  const bad = (field: ArticleField): ArticleResult => ({ ok: false, field, reason: "invalid" });
  let problem: ArticleResult | null = null;
  if (!/^[a-z0-9-]{2,32}$/.test(input.category)) problem = bad("category");
  else if (title.length < 5 || title.length > 160) problem = bad("title");
  else if (stance.length < 5 || stance.length > 280) problem = bad("stance");
  else if (body.length < 1 || body.length > 20000) problem = bad("body");
  else if (sources.length < 1 || sources.length > 10 || sources.some((s) => !s)) problem = bad("sources");
  else if (
    input.images.length > 6 ||
    input.images.some((i) => !isOwnImagePath(i.path, user.id) || i.alt.trim().length < 1 || i.alt.trim().length > 200)
  ) problem = bad("images");
  if (problem) {
    await cleanupImages();
    return problem;
  }

  // 1. 存文章
  const { data, error } = await supabase
    .from("articles")
    .insert({ category_slug: input.category, title, stance, body, tags: normalizeTags(input.tags), sources: sources as string[] })
    .select("id")
    .single();

  if (error) {
    console.error("createArticle:", error.message);
    await cleanupImages();
    const missing = /could not find the table|does not exist/i.test(error.message) || ["42P01", "PGRST205"].includes(error.code);
    return { ok: false, reason: missing ? "needs-migration" : error.code === "42501" ? "forbidden" : "failed" };
  }

  // 2. 存圖片（照順序）。失敗就整篇撤回，不留下缺圖的半成品
  if (input.images.length) {
    const { error: imgError } = await supabase
      .from("article_images")
      .insert(input.images.map((img, position) => ({ article_id: data.id, position, path: img.path, alt: img.alt.trim() })));
    if (imgError) {
      console.error("article images:", imgError.message);
      await supabase.from("articles").delete().eq("id", data.id);
      await cleanupImages();
      return { ok: false, field: "images", reason: "failed" };
    }
  }

  // 3. 如果是回答某個願望：把願望標記為已解答，並連到這篇文章（資料庫函式會檢查權限）
  if (input.wishId) {
    const { error: wishError } = await supabase.rpc("answer_wish", { wid: input.wishId, aid: data.id });
    if (wishError) console.error("answer_wish:", wishError.message); // 失敗不影響文章本身
    revalidatePath("/wishes");
  }

  refresh();
  redirect(`/articles/${data.id}`);
}

// ─────────── 按讚 ───────────

export async function toggleArticleLike(articleId: number, like: boolean) {
  const user = await requireUser();
  const supabase = await createClient();
  if (like) {
    const { error } = await supabase.from("article_likes").insert({ article_id: articleId });
    if (error && error.code !== "23505") console.error("article like:", error.message);
  } else {
    await supabase.from("article_likes").delete().eq("article_id", articleId).eq("user_id", user.id);
  }
  refresh(articleId);
}

// ─────────── 留言 ───────────

export type CommentState = { status: "idle" | "sent" | "invalid" | "failed" };

export async function addComment(articleId: number, _prev: CommentState, formData: FormData): Promise<CommentState> {
  await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (body.length < 1 || body.length > 1000) return { status: "invalid" };
  const supabase = await createClient();
  const { error } = await supabase.from("article_comments").insert({ article_id: articleId, body });
  if (error) {
    console.error("addComment:", error.message);
    return { status: "failed" };
  }
  refresh(articleId);
  return { status: "sent" };
}

// ─────────── 刪除（作者本人或審閱者）───────────

export async function deleteArticle(articleId: number) {
  const user = await requireUser();
  const supabase = await createClient();

  const { data: art } = await supabase.from("articles").select("author_id, images:article_images ( path )").eq("id", articleId).maybeSingle();
  if (!art) redirect("/articles");
  if (art.author_id !== user.id && !can(user.role, "review")) redirect(`/articles/${articleId}`);

  const paths = ((art.images ?? []) as { path: string }[]).map((i) => i.path);
  const { error } = await supabase.from("articles").delete().eq("id", articleId);
  if (error) {
    console.error("deleteArticle:", error.message);
    redirect(`/articles/${articleId}`);
  }
  if (paths.length) await supabase.storage.from(POST_BUCKET).remove(paths);

  refresh();
  redirect("/articles");
}
