// ═══════════════════════════════════════════════════════════
// 網站支援的語言（i18n = internationalization，國際化）
//   en、zh-Hant-TW：原本就寫在程式碼裡（<T en="…" zh="…" />）
//   ja、ko、fr：放在同資料夾的 ja.json／ko.json／fr.json 字典裡，用「英文原文」當索引
// 想新增語言：在這裡加一筆、建立對應的 .json 字典，並在 globals.css 的「多語顯示」加一條規則
// ═══════════════════════════════════════════════════════════

export const LANGS = [
  { code: "en", label: "English" },
  { code: "zh-Hant-TW", label: "中文" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "fr", label: "Français" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];

/** 用字典翻譯的語言（英文、中文以外） */
export const DICT_LANGS = ["ja", "ko", "fr"] as const;
export type DictLang = (typeof DICT_LANGS)[number];

export const LANG_CODES: readonly string[] = LANGS.map((l) => l.code);

export function isLang(v: unknown): v is Lang {
  return typeof v === "string" && LANG_CODES.includes(v);
}
