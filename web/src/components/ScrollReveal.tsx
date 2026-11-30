"use client"; // 需要偵測捲動位置，只能在瀏覽器執行

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// 要淡入的元素（要跟 globals.css 裡 :where(...) 的清單一致）
const SELECTOR =
  ".page-intro > *, section h2, section .sub, .card, .layers, .table-wrap, .flow, .phase, .empty, .tile";

/** 不畫任何東西，只負責：元素捲進畫面時加上 .is-visible，讓 CSS 播放動畫 */
export default function ScrollReveal() {
  const pathname = usePathname();

  // useEffect：等頁面出現在瀏覽器之後才執行。
  // [pathname] 表示「網址改變（換頁）時再執行一次」，新頁面的元素才會被偵測到。
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(`main :is(${SELECTOR})`);

    targets.forEach((el) => {
      // 同一排的元素依序延遲一點點，產生「接連出現」的感覺
      const index = Array.from(el.parentElement?.children ?? []).indexOf(el);
      el.style.transitionDelay = Math.min(index, 6) * 90 + "ms";
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.classList.add("is-visible");
            // 淡入完成後清掉延遲，不然滑鼠移上去的「浮起」效果也會被延遲
            el.addEventListener("transitionend", () => (el.style.transitionDelay = ""), { once: true });
            observer.unobserve(entry.target); // 只播一次
          }
        });
      },
      { threshold: 0.15 }, // 元素露出 15% 時觸發
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect(); // 換頁時停止監看舊頁面
  }, [pathname]);

  return null;
}
