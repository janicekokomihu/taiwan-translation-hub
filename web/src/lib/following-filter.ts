// 「追蹤中」動態的篩選條件：作者是我追蹤的人「或」類別是我追蹤的主題

export type Following = { authorIds: string[]; categories: string[] };

/** 組出 Supabase 的 or 篩選字串；什麼都沒追蹤時回傳 null */
export function followingFilter(f: Following): string | null {
  // 只接受格式正確的 id／代號，避免奇怪字元混進查詢
  const ids = f.authorIds.filter((id) => /^[0-9a-f-]{36}$/.test(id));
  const cats = f.categories.filter((c) => /^[a-z0-9-]{2,32}$/.test(c));
  const parts: string[] = [];
  if (ids.length) parts.push(`author_id.in.(${ids.join(",")})`);
  if (cats.length) parts.push(`category_slug.in.(${cats.join(",")})`);
  return parts.length ? parts.join(",") : null;
}
