import ja from "./ja.json";
import ko from "./ko.json";
import fr from "./fr.json";
import type { DictLang, Lang } from "./langs";

/**
 * 日、韓、法文字典：{ "英文原文": "翻譯" }。
 * 找不到翻譯時回傳 undefined，畫面會改顯示英文（不會出現空白）。
 */
const DICTS: Record<DictLang, Record<string, string>> = { ja, ko, fr };

export function lookup(lang: DictLang, en: string): string | undefined {
  const exact = DICTS[lang][en];
  if (exact !== undefined) return exact;
  // 原文前後多了空白（例如後面緊接一個連結）時，用去掉空白的版本查，再把空白補回去
  const trimmed = en.trim();
  if (trimmed === en) return undefined;
  const found = DICTS[lang][trimmed];
  return found === undefined ? undefined : en.replace(trimmed, found);
}

/**
 * 給「只能放純文字」的地方用（placeholder、確認視窗、aria-label）：
 * 依語言回傳一段文字。日韓法查字典，查不到就用英文。
 */
export function t(lang: Lang, en: string, zh: string): string {
  if (lang === "en") return en;
  if (lang === "zh-Hant-TW") return zh;
  return lookup(lang, en) ?? en;
}
