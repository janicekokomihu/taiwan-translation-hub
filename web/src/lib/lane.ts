import "server-only";

import { cookies } from "next/headers";

// 「通道」：第一次來的訪客，或熟悉臺灣的在地人。決定首頁要用哪一種方式呈現
export type Lane = "visitor" | "local";

export const LANE_COOKIE = "lane";

/** 讀取這位訪客選過的通道（cookie）；還沒選過回傳 null */
export async function getLane(): Promise<Lane | null> {
  const v = (await cookies()).get(LANE_COOKIE)?.value;
  return v === "visitor" || v === "local" ? v : null;
}
