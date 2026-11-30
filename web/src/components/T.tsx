import type { ReactNode } from "react";

/**
 * 雙語文字：同時輸出英文與中文兩個 <span>，
 * 由 globals.css 依照 <html lang> 決定顯示哪一個。
 *
 * 用法：<T en="Roadmap" zh="發展階段" />
 */
export default function T({ en, zh }: { en: ReactNode; zh: ReactNode }) {
  return (
    <>
      <span lang="en">{en}</span>
      <span lang="zh-Hant-TW">{zh}</span>
    </>
  );
}
