"use client"; // 需要處理點擊、使用 localStorage

/** 淺色（極簡）↔ 深色（未來感）切換按鈕 */
export default function ThemeToggle() {
  function toggle() {
    const html = document.documentElement;
    const next = html.dataset.theme === "dark" ? "light" : "dark";
    html.dataset.theme = next; // CSS 會依 data-theme 換一整套顏色
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  return (
    <button className="pill line icon" type="button" onClick={toggle}>
      {/* 圖示純裝飾；文字給螢幕閱讀器（視覺上隱藏） */}
      <span aria-hidden="true">◐</span>
      <span className="sr-only">
        <span lang="en">Switch light / dark theme</span>
        <span lang="zh-Hant-TW">切換淺色／深色主題</span>
      </span>
    </button>
  );
}
