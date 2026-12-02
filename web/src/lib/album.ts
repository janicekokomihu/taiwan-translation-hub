import "server-only";

import { createClient } from "@/lib/supabase/server";

export type Photo = {
  id: number;
  path: string;
  width: number;
  height: number;
  title: string;
  caption: string | null;
  alt: string;
  placeSlug: string;
  takenOn: string | null;
  createdAt: string;
  author: { id: string; name: string | null; avatarPath: string | null } | null;
};

export type Result<T> = { ok: true; data: T } | { ok: false; needsMigration: boolean };

const SELECT = "id, path, width, height, title, caption, alt, place_slug, taken_on, created_at, author:profiles!photos_author_id_fkey ( id, display_name, avatar_path )";

type Row = {
  id: number; path: string; width: number; height: number; title: string; caption: string | null; alt: string;
  place_slug: string; taken_on: string | null; created_at: string;
  author: { id: string; display_name: string | null; avatar_path: string | null } | null;
};

const toPhoto = (r: Row): Photo => ({
  id: r.id, path: r.path, width: r.width, height: r.height, title: r.title, caption: r.caption, alt: r.alt,
  placeSlug: r.place_slug, takenOn: r.taken_on, createdAt: r.created_at,
  author: r.author ? { id: r.author.id, name: r.author.display_name, avatarPath: r.author.avatar_path } : null,
});

function isMissing(error: { code?: string; message?: string } | null) {
  return !!error && (["42P01", "PGRST205", "42703"].includes(error.code ?? "") || /could not find the table/i.test(error.message ?? ""));
}

/** 相簿列表：最新的在前，可依縣市篩選 */
export async function listPhotos(opts: { place?: string; limit?: number } = {}): Promise<Result<Photo[]>> {
  const supabase = await createClient();
  let q = supabase.from("photos").select(SELECT).order("id", { ascending: false }).limit(opts.limit ?? 60);
  if (opts.place) q = q.eq("place_slug", opts.place);
  const { data, error } = await q.returns<Row[]>();
  if (error) {
    if (!isMissing(error)) console.error("listPhotos:", error.message);
    return { ok: false, needsMigration: isMissing(error) };
  }
  return { ok: true, data: data.map(toPhoto) };
}

/** 單張照片，加上「上一張（較新）」與「下一張（較舊）」的 id，方便左右切換 */
export async function getPhoto(id: number, place?: string): Promise<Result<{ photo: Photo; newer: number | null; older: number | null } | null>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("photos").select(SELECT).eq("id", id).maybeSingle<Row>();
  if (error) {
    if (!isMissing(error)) console.error("getPhoto:", error.message);
    return { ok: false, needsMigration: isMissing(error) };
  }
  if (!data) return { ok: true, data: null };

  // 相鄰的照片：用 id 的大小判斷新舊（id 是依上傳順序遞增的）；有篩選縣市時只在同縣市裡切換
  const neighbor = (dir: "newer" | "older") => {
    let q = supabase.from("photos").select("id");
    q = dir === "newer" ? q.gt("id", id).order("id", { ascending: true }) : q.lt("id", id).order("id", { ascending: false });
    if (place) q = q.eq("place_slug", place);
    return q.limit(1).maybeSingle<{ id: number }>();
  };
  const [newer, older] = await Promise.all([neighbor("newer"), neighbor("older")]);

  return { ok: true, data: { photo: toPhoto(data), newer: newer.data?.id ?? null, older: older.data?.id ?? null } };
}
