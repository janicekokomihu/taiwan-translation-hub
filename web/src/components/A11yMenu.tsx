"use client"; // 需要點擊、讀寫 localStorage、朗讀（瀏覽器的 speechSynthesis）

import { useState, useSyncExternalStore } from "react";
import T from "./T";
import { DEFAULT_A11Y, readA11y, saveA11y, type A11ySettings, type TextSize } from "@/lib/a11y";
import { useLang } from "@/i18n/useLang";

const ISSUES = "https://github.com/janicekokomihu/taiwan-translation-hub/issues/new";

// ─────────── 訂閱 <html> 的 data-* 屬性：在任何地方改設定，這裡都會跟著更新 ───────────
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-text", "data-contrast", "data-motion", "data-links", "data-reading", "data-theme"],
  });
  return () => observer.disconnect();
}
// 回傳字串（而不是物件），useSyncExternalStore 才能判斷「有沒有變」
function getSnapshot() {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem("theme");
  } catch {}
  const theme = stored === "light" || stored === "dark" ? stored : "system";
  return JSON.stringify({ ...readA11y(), theme });
}
const getServerSnapshot = () => JSON.stringify({ ...DEFAULT_A11Y, theme: "system" });

// 朗讀功能：瀏覽器支援才顯示按鈕
const noopSubscribe = () => () => {};
const canSpeak = () => "speechSynthesis" in window;

function setTheme(next: string) {
  const html = document.documentElement;
  try {
    if (next === "system") localStorage.removeItem("theme");
    else localStorage.setItem("theme", next);
  } catch {}
  html.dataset.theme = next === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : next;
}

/** 把頁面文字切成一句一句：太長的單段朗讀，有些瀏覽器唸到一半會停 */
function toChunks(text: string): string[] {
  const parts = text.split(/(?<=[.!?。！？])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
  const chunks: string[] = [];
  for (const p of parts) {
    const last = chunks[chunks.length - 1];
    if (last && last.length + p.length < 200) chunks[chunks.length - 1] = `${last} ${p}`;
    else chunks.push(p);
  }
  return chunks;
}

/**
 * 無障礙選單：頁首的 ♿ 按鈕，打開後可以調整文字大小、對比、動畫、連結底線、易讀模式、主題，並朗讀頁面。
 * 用瀏覽器原生的 popover：按 Esc 或點外面就會關閉，鍵盤操作也由瀏覽器處理（best practice）。
 */
export default function A11yMenu() {
  const state = JSON.parse(useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)) as A11ySettings & { theme: string };
  const speechOk = useSyncExternalStore(noopSubscribe, canSpeak, () => false);
  const lang = useLang();
  const [speaking, setSpeaking] = useState(false);

  const update = (patch: Partial<A11ySettings>) => {
    const { text, contrast, motion, links, reading } = state;
    saveA11y({ text, contrast, motion, links, reading, ...patch });
  };

  function readAloud() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    // innerText 只會拿到「看得見」的文字，所以只唸目前語言（其他語言被 CSS 藏起來了）
    const text = document.getElementById("main")?.innerText ?? "";
    const chunks = toChunks(text);
    if (chunks.length === 0) return;
    synth.cancel();
    chunks.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c);
      u.lang = lang === "zh-Hant-TW" ? "zh-TW" : lang; // 瀏覽器會挑這個語言的聲音
      if (i === chunks.length - 1) u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.speak(u);
    });
    setSpeaking(true);
  }

  const sizes: { v: TextSize; label: string; en: string; zh: string }[] = [
    { v: "md", label: "A", en: "Standard text", zh: "標準文字" },
    { v: "lg", label: "A", en: "Large text", zh: "大字" },
    { v: "xl", label: "A", en: "Extra large text", zh: "特大字" },
  ];
  const toggles: { key: "contrast" | "motion" | "links" | "reading"; en: string; zh: string; hintEn: string; hintZh: string }[] = [
    { key: "contrast", en: "Higher contrast", zh: "高對比", hintEn: "Darker text and borders", hintZh: "文字與邊框更深、更清楚" },
    { key: "motion", en: "Stop animations", zh: "停止動畫", hintEn: "No moving or fading effects", hintZh: "關閉移動與淡入效果" },
    { key: "links", en: "Underline links", zh: "連結加底線", hintEn: "Spot links without relying on color", hintZh: "不靠顏色也能分辨連結" },
    { key: "reading", en: "Easier reading", zh: "易讀模式", hintEn: "More space between lines, letters and words", hintZh: "加大行距、字距與詞距" },
  ];

  return (
    <>
      <button className="pill line icon a11y-btn" type="button" popoverTarget="a11y-panel">
        {/* 國際通用的「無障礙」圖示（圓圈裡張開雙手的人） */}
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="6.8" r="1.6" fill="currentColor" />
          <path d="M6.5 9.4 12 10.4l5.5-1M12 10.4v4.1m0 0-2.6 4.6m2.6-4.6 2.6 4.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="sr-only"><T en="Accessibility settings" zh="無障礙設定" /></span>
      </button>

      <div id="a11y-panel" popover="auto" className="a11y-panel" role="dialog" aria-labelledby="a11y-title">
        <div className="a11y-head">
          <h2 id="a11y-title"><T en="Accessibility" zh="無障礙設定" /></h2>
          <button type="button" className="pet-x" popoverTarget="a11y-panel" popoverTargetAction="hide" aria-label="Close · 關閉">×</button>
        </div>

        {/* 文字大小：三個 radio，鍵盤可以用方向鍵切換 */}
        <fieldset className="a11y-sizes">
          <legend><T en="Text size" zh="文字大小" /></legend>
          {sizes.map((s, i) => (
            <label key={s.v} className={`a11y-size s${i}`}>
              <input type="radio" name="a11y-text" checked={state.text === s.v} onChange={() => update({ text: s.v })} />
              <span aria-hidden="true">{s.label}</span>
              <span className="sr-only"><T en={s.en} zh={s.zh} /></span>
            </label>
          ))}
        </fieldset>

        {/* 開關：role="switch" 讓螢幕閱讀器唸出「開啟／關閉」 */}
        <ul className="a11y-toggles">
          {toggles.map((t) => (
            <li key={t.key}>
              <button type="button" role="switch" aria-checked={state[t.key]} className="a11y-switch" onClick={() => update({ [t.key]: !state[t.key] })}>
                <span className="a11y-switch-text">
                  <b><T en={t.en} zh={t.zh} /></b>
                  <small><T en={t.hintEn} zh={t.hintZh} /></small>
                </span>
                <span className="a11y-track" aria-hidden="true"><span className="a11y-thumb" /></span>
              </button>
            </li>
          ))}
        </ul>

        <fieldset className="a11y-theme">
          <legend><T en="Theme" zh="主題" /></legend>
          {([["light", "Light", "淺色"], ["dark", "Dark", "深色"], ["system", "System", "跟隨系統"]] as const).map(([v, en, zh]) => (
            <label key={v} className="seg-option small">
              <input type="radio" name="a11y-theme" checked={state.theme === v} onChange={() => setTheme(v)} />
              <span><T en={en} zh={zh} /></span>
            </label>
          ))}
        </fieldset>

        {speechOk && (
          <button type="button" className={`pill ${speaking ? "dark" : "line"} a11y-read`} onClick={readAloud} aria-pressed={speaking}>
            <span aria-hidden="true">{speaking ? "■" : "🔊"}</span>{" "}
            {speaking ? <T en="Stop reading" zh="停止朗讀" /> : <T en="Read this page aloud" zh="朗讀這一頁" />}
          </button>
        )}

        <div className="a11y-foot">
          <button type="button" className="text-link" onClick={() => saveA11y(DEFAULT_A11Y)}>
            <T en="Reset" zh="全部重設" />
          </button>
          <span className="fine">
            <T en="Saved on this device. " zh="只儲存在這台裝置上。" />
            <a href={ISSUES} target="_blank" rel="noopener noreferrer"><T en="Found a barrier? Tell us." zh="遇到使用障礙？告訴我們。" /></a>
          </span>
        </div>
      </div>
    </>
  );
}
