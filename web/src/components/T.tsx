import type { ReactNode } from "react";
import { lookup } from "@/i18n/dict";
import { DICT_LANGS, type DictLang, type Lang } from "@/i18n/langs";

/** 填進 {佔位符} 的值：數字、不需翻譯的文字（例如人名），或 [英文, 中文] 配對（例如縣市名，日韓法會查字典） */
type Var = string | number | readonly [en: string, zh: string];

function fill(template: string, vars: Record<string, Var>, lang: Lang): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => {
    const v = vars[name];
    if (v === undefined) return whole;
    if (typeof v !== "object") return String(v);
    if (lang === "en") return v[0];
    if (lang === "zh-Hant-TW") return v[1];
    const direct = lookup(lang, v[0]);
    if (direct) return direct;
    // 英文句中用小寫（例如 "special municipality"），字典存的是開頭大寫的寫法 → 再查一次；法文同樣改回小寫開頭
    const cap = lookup(lang, v[0].charAt(0).toUpperCase() + v[0].slice(1));
    if (cap) return lang === "fr" && v[0].charAt(0) !== v[0].charAt(0).toUpperCase() ? cap.charAt(0).toLowerCase() + cap.slice(1) : cap;
    return v[0];
  });
}

type Props = {
  en: ReactNode;
  zh: ReactNode;
  /** 需要時可以直接給日、韓、法文（例如「3 小時前」這種每次都不一樣的文字）；沒給就查字典 */
  ja?: ReactNode;
  ko?: ReactNode;
  fr?: ReactNode;
  /**
   * 會變動的文字用 {佔位符}，例如 <T en="Replies ({n})" zh="回覆（{n}）" vars={{ n: 3 }} />
   * 字典裡只需要翻譯一次「模板」，數字或名稱由這裡填進每種語言
   */
  vars?: Record<string, Var>;
};

/**
 * 多語文字：輸出每一種語言的 <span>，由 globals.css 依照 <html lang> 決定顯示哪一個。
 *
 * 用法不變：<T en="Roadmap" zh="發展階段" />
 * 日、韓、法文會用英文原文到 src/i18n/*.json 字典查；查不到就顯示英文，不會空白。
 *
 * data-t 列出「哪些語言要顯示這個 span」，例如沒有日文翻譯時，英文 span 是 data-t="en ja"。
 */
export default function T({ en, zh, vars, ...given }: Props) {
  const key = typeof en === "string" ? en : null;
  const extra: Partial<Record<DictLang, ReactNode>> = {};
  const fallbackToEn: DictLang[] = [];
  for (const l of DICT_LANGS) {
    let v = given[l] ?? (key !== null ? lookup(l, key) : undefined);
    if (vars && typeof v === "string") v = fill(v, vars, l);
    if (v === undefined || v === null || v === "") fallbackToEn.push(l);
    else extra[l] = v;
  }
  const enOut = vars && typeof en === "string" ? fill(en, vars, "en") : en;
  const zhOut = vars && typeof zh === "string" ? fill(zh, vars, "zh-Hant-TW") : zh;

  return (
    <>
      <span lang="en" data-t={["en", ...fallbackToEn].join(" ")}>{enOut}</span>
      <span lang="zh-Hant-TW" data-t="zh-Hant-TW">{zhOut}</span>
      {DICT_LANGS.map((l) =>
        extra[l] === undefined ? null : (
          <span key={l} lang={l} data-t={l}>{extra[l]}</span>
        ),
      )}
    </>
  );
}
