"use client"; // 讀 <html lang>，只能在瀏覽器執行

import { useSyncExternalStore } from "react";
import { isLang, type Lang } from "./langs";

// 訂閱 <html lang> 的變化：任何地方切換語言，用到這個 hook 的元件都會跟著更新
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => observer.disconnect();
}
const getSnapshot = (): Lang => {
  const v = document.documentElement.lang;
  return isLang(v) ? v : "en";
};
const getServerSnapshot = (): Lang => "en";

/** 目前畫面使用的語言（給 Client Component 用） */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** 切換語言：改 <html lang>（CSS 依它決定顯示哪種文字），並記在這個瀏覽器 */
export function chooseLang(next: Lang) {
  document.documentElement.lang = next;
  try {
    localStorage.setItem("lang", next);
  } catch {}
}
