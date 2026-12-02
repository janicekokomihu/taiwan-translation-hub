// ═══════════════════════════════════════════════════════════
// 無障礙設定（a11y = accessibility，a 和 y 中間有 11 個字母）
// 存在這個瀏覽器的 localStorage，套用方式是在 <html> 加上 data-* 屬性，
// 再由 globals.css 的「無障礙設定」段落改變外觀。
// layout.tsx 的 initScript 會在畫面出現前先套用一次，所以不會閃一下。
// ═══════════════════════════════════════════════════════════

export type TextSize = "md" | "lg" | "xl";

export type A11ySettings = {
  text: TextSize; // 文字大小：標準／大／特大
  contrast: boolean; // 高對比：文字與邊框更深
  motion: boolean; // 停止動畫（true = 減少動態效果）
  links: boolean; // 所有連結加底線（不只靠顏色辨識）
  reading: boolean; // 易讀模式：加大行距、字距、詞距（對閱讀障礙者友善）
};

export const DEFAULT_A11Y: A11ySettings = { text: "md", contrast: false, motion: false, links: false, reading: false };

const KEY = "a11y";

/** <html> 上對應的屬性；值為 null 代表移除屬性（= 預設） */
function attrs(s: A11ySettings): Record<string, string | null> {
  return {
    text: s.text === "md" ? null : s.text,
    contrast: s.contrast ? "more" : null,
    motion: s.motion ? "reduce" : null,
    links: s.links ? "underline" : null,
    reading: s.reading ? "easy" : null,
  };
}

/** 從 <html> 讀回目前的設定（給 useSyncExternalStore 用） */
export function readA11y(): A11ySettings {
  const d = document.documentElement.dataset;
  return {
    text: d.text === "lg" || d.text === "xl" ? d.text : "md",
    contrast: d.contrast === "more",
    motion: d.motion === "reduce",
    links: d.links === "underline",
    reading: d.reading === "easy",
  };
}

/** 套用並記住設定 */
export function saveA11y(s: A11ySettings) {
  const d = document.documentElement.dataset;
  for (const [k, v] of Object.entries(attrs(s))) {
    if (v === null) delete d[k];
    else d[k] = v;
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

/** 給 initScript 用的同一套規則（純 JavaScript 字串，畫面出現前執行） */
export const A11Y_INIT = `
  var a = JSON.parse(localStorage.getItem('${KEY}') || '{}');
  if (a.text === 'lg' || a.text === 'xl') d.dataset.text = a.text;
  if (a.contrast) d.dataset.contrast = 'more';
  if (a.motion) d.dataset.motion = 'reduce';
  if (a.links) d.dataset.links = 'underline';
  if (a.reading) d.dataset.reading = 'easy';
`;
