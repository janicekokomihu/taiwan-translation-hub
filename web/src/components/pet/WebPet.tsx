"use client"; // 需要點擊、計時器、讀目前網址與 localStorage，所以是 Client Component

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import T from "@/components/T";
import { PET_NAME, tipsFor } from "@/content/pet-tips";
import PetBear from "./PetBear";

// ─────────── 「要不要讓小福休息（隱藏）」：存在 localStorage，所有頁面共用 ───────────
// 用 useSyncExternalStore 訂閱：在任何一頁按「休息」，畫面上的小福都會同步消失
const HIDDEN_KEY = "pet-hidden";
const GREETED_KEY = "pet-greeted";
const CHANGE_EVENT = "pet-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange); // 其他分頁改了也同步
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
function getHidden() {
  try {
    return localStorage.getItem(HIDDEN_KEY) === "1";
  } catch {
    return false; // 無痕模式等讀不到時，就照常顯示
  }
}
const getServerHidden = () => false;

function setHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.setItem(HIDDEN_KEY, "1");
    else localStorage.removeItem(HIDDEN_KEY);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * 網站小寵物「小福」：依照目前頁面給出操作提示。
 * 使用時要包在 <Suspense> 裡（usePathname 是執行時才知道的資料）。
 */
export default function WebPet() {
  const pathname = usePathname();
  const hidden = useSyncExternalStore(subscribe, getHidden, getServerHidden);

  if (hidden) {
    return (
      <button type="button" className="pet-return" onClick={() => setHidden(false)} title="Bring Formo back · 叫小福回來">
        <span aria-hidden="true">🐾</span>
        <span className="sr-only">Bring Formo back · 叫小福回來</span>
      </button>
    );
  }

  // key={pathname}：換頁時整個重新建立 → 提示從第一則開始、泡泡收起、小福跳一下打招呼
  return <Pet key={pathname} pathname={pathname} />;
}

function Pet({ pathname }: { pathname: string }) {
  const tips = tipsFor(pathname);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const bubbleId = useId();
  const tip = tips[index];

  // 第一次來網站：1.5 秒後自動打開泡泡打招呼（只有一次，之後不會一直跳出來煩人）
  useEffect(() => {
    let greeted = true;
    try {
      greeted = localStorage.getItem(GREETED_KEY) === "1";
    } catch {}
    if (greeted) return;
    const timer = setTimeout(() => {
      setOpen(true);
      try {
        localStorage.setItem(GREETED_KEY, "1");
      } catch {}
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // 泡泡打開時，按 Esc 可以關掉
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    // 寫文章頁底部有固定的「發佈」列，小福要站高一點才不會擋住
    <aside className="pet" data-open={open} data-lift={pathname === "/write" || undefined} aria-label="Page guide · 頁面小幫手">
      <div className="pet-bubble" id={bubbleId} hidden={!open}>
        <div className="pet-head">
          <strong>
            <T en={PET_NAME[0]} zh={PET_NAME[1]} />
          </strong>
          {tips.length > 1 && (
            <span className="pet-count" aria-label={`Tip ${index + 1} of ${tips.length}`}>
              {index + 1}/{tips.length}
            </span>
          )}
          <button type="button" className="pet-x" onClick={() => setOpen(false)} aria-label="Close · 關閉">
            ×
          </button>
        </div>

        {/* aria-live：按「下一則」換內容時，螢幕閱讀器會唸出新的提示 */}
        <p className="pet-tip" aria-live="polite">
          <T en={tip.en} zh={tip.zh} />
        </p>

        <div className="pet-actions">
          {tip.href && tip.cta && (
            <Link className="pet-cta" href={tip.href}>
              <T en={tip.cta[0]} zh={tip.cta[1]} /> <span aria-hidden="true">→</span>
            </Link>
          )}
          {tips.length > 1 && (
            <button type="button" className="pet-next" onClick={() => setIndex((index + 1) % tips.length)}>
              <T en="Next tip" zh="下一則" />
            </button>
          )}
        </div>

        <button type="button" className="pet-rest" onClick={() => setHidden(true)}>
          <T en="Let Formo rest" zh="讓小福休息一下" />
        </button>
      </div>

      <button
        type="button"
        className="pet-bear"
        aria-expanded={open}
        aria-controls={bubbleId}
        onClick={() => setOpen(!open)}
        title="Formo · 小福"
      >
        <PetBear />
        <span className="sr-only">Formo, tips for this page · 小福：這一頁的小提示</span>
      </button>
    </aside>
  );
}
