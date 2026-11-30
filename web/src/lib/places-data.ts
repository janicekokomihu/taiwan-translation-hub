import "server-only";

import { createClient } from "@/lib/supabase/server";
import { PLACES } from "@/content/places";

/**
 * 每個縣市有幾篇相關貼文（Fun Fact＋文章，依標籤判斷）。
 * 地圖用這個數字決定顏色深淺：內容越多，顏色越深。資料表還不存在時全部當 0。
 */
export async function getPlaceCounts(): Promise<Map<string, number>> {
  const supabase = await createClient();
  const [facts, articles] = await Promise.all([
    supabase.from("fun_facts").select("tags").limit(2000),
    supabase.from("articles").select("tags").limit(2000),
  ]);

  const rows = [...(facts.data ?? []), ...(articles.data ?? [])] as { tags: string[] | null }[];
  const counts = new Map<string, number>();
  for (const place of PLACES) {
    const wanted = new Set(place.tags);
    const n = rows.filter((r) => (r.tags ?? []).some((t) => wanted.has(t))).length;
    counts.set(place.id, n);
  }
  return counts;
}
