"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import T from "@/components/T";
import { toggleLike } from "@/app/fun-facts/actions";

/**
 * 按讚按鈕：用「樂觀更新」（optimistic UI）——按下去畫面立刻變，不等伺服器回應；
 * 伺服器存好後頁面會重新整理成真正的數字，萬一失敗就自動恢復原狀。
 */
export default function LikeButton({ factId, liked, count, loggedIn }: {
  factId: number; liked: boolean; count: number; loggedIn: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic({ liked, count });
  const [, startTransition] = useTransition();

  if (!loggedIn) {
    return (
      <Link className="like-btn" href="/login" title="Log in to like">
        <span aria-hidden="true">♡</span> <span className="like-count">{count}</span>
        <span className="sr-only"><T en="Log in to like" zh="登入後按讚" /></span>
      </Link>
    );
  }

  function onClick() {
    const next = !optimistic.liked;
    startTransition(async () => {
      setOptimistic({ liked: next, count: optimistic.count + (next ? 1 : -1) });
      await toggleLike(factId, next);
    });
  }

  return (
    <button type="button" className={`like-btn${optimistic.liked ? " on" : ""}`} onClick={onClick} aria-pressed={optimistic.liked}>
      <span aria-hidden="true">{optimistic.liked ? "♥" : "♡"}</span> <span className="like-count">{optimistic.count}</span>
      <span className="sr-only"><T en="Like" zh="按讚" /></span>
    </button>
  );
}
