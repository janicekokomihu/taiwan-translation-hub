"use client"; // 需要處理點擊、使用 localStorage，所以是在瀏覽器執行的 Client Component

export default function LangToggle() {
  function toggle() {
    const html = document.documentElement;
    const next = html.lang === "en" ? "zh-Hant-TW" : "en";
    html.lang = next; // 改這一個值，CSS 就會切換整頁的語言
    try {
      localStorage.setItem("lang", next); // 記住選擇；瀏覽器不允許時就略過
    } catch {}
  }

  return (
    <button className="pill quiet lang-toggle" type="button" onClick={toggle}>
      {/* 按鈕顯示「可以切換到」的語言，由 CSS 決定顯示哪一個 */}
      <span className="when-en">中文</span>
      <span className="when-zh">EN</span>
    </button>
  );
}
