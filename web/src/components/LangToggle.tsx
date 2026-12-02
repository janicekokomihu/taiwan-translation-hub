"use client"; // 需要處理選擇、讀寫 localStorage 與 <html lang>

import { LANGS, isLang } from "@/i18n/langs";
import { chooseLang, useLang } from "@/i18n/useLang";

/**
 * 語言選單：🌐 加上目前語言的名稱（例如「日本語 ▾」），點開列出全部語言。
 * 用瀏覽器原生的 <select>：鍵盤、螢幕閱讀器、手機的選單都直接支援（best practice：能用原生元件就用原生）。
 * 每個語言名稱都用「該語言自己」寫，看不懂目前語言的人也找得到自己的語言。
 */
export default function LangToggle() {
  const current = useLang();

  return (
    <label className="lang-select">
      <span className="lang-globe" aria-hidden="true">🌐</span>
      <span className="sr-only">Language · 語言 · 言語 · 언어 · Langue</span>
      <select
        value={current}
        onChange={(e) => {
          if (isLang(e.target.value)) chooseLang(e.target.value);
        }}
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code} lang={l.code}>
            {l.label}
          </option>
        ))}
      </select>
      <span className="lang-caret" aria-hidden="true">▾</span>
    </label>
  );
}
