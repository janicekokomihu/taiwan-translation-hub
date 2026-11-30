"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** 鍵盤操作：← 上一張、→ 下一張、Esc 回到相簿（正在輸入文字時不攔截） */
export default function KeyNav({ prev, next, back }: { prev: string | null; next: string | null; back: string }) {
  const router = useRouter();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowLeft" && prev) router.push(prev, { scroll: false });
      if (e.key === "ArrowRight" && next) router.push(next, { scroll: false });
      if (e.key === "Escape") router.push(back);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, back, router]);
  return null;
}
