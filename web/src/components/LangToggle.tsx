"use client"; // 需要處理點擊、讀寫 localStorage 與 <html lang>

import { useSyncExternalStore } from "react";

type Lang = "en" | "zh-Hant-TW";

// 訂閱 <html lang> 的變化：在設定頁改語言時，這裡也會跟著更新
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
}
const getSnapshot = (): Lang => (document.documentElement.lang === "zh-Hant-TW" ? "zh-Hant-TW" : "en");
const getServerSnapshot = (): Lang => "en";

/** 切換語言：改 <html lang>（CSS 依它切換整頁文字），並記住選擇 */
function choose(next: Lang) {
  document.documentElement.lang = next;
  try {
    localStorage.setItem("lang", next);
  } catch {}
}

const OPTIONS: { value: Lang; label: string; full: string }[] = [
  { value: "en", label: "EN", full: "English" },
  { value: "zh-Hant-TW", label: "中", full: "中文（繁體）" },
];

/**
 * 語言切換：兩個選項並排（分段控制），目前的語言會反白。
 * 一眼就看得出「可以選語言」以及「現在是哪一種」。
 */
export default function LangToggle() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className="lang-seg" role="group" aria-label="Language · 語言">
      <span className="lang-globe" aria-hidden="true">🌐</span>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          data-v={o.value} // 反白由 CSS 依 <html lang> 決定，載入瞬間就正確，不會閃
          aria-pressed={current === o.value}
          aria-label={o.full}
          title={o.full}
          onClick={() => choose(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
