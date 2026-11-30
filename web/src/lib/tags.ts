// 標籤整理：伺服器（存檔前）與瀏覽器（即時預覽）共用

/** 「#夜市, 台南 颱風假」→ ["夜市","台南","颱風假"]：去掉 #、轉小寫、去重複，最多 5 個，每個最多 24 字 */
export function normalizeTags(input: string): string[] {
  const tags = input
    .split(/[\s,，、#]+/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => /^[\p{L}\p{N}_-]{1,24}$/u.test(t));
  return Array.from(new Set(tags)).slice(0, 5);
}
