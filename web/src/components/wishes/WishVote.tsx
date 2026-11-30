"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import T from "@/components/T";
import { toggleWishVote } from "@/app/wishes/actions";

/** 「我也想知道」投票按鈕：直立的 ▲＋票數，樂觀更新（按了立刻變） */
export default function WishVote({ id, votes, voted, loggedIn }: { id: number; votes: number; voted: boolean; loggedIn: boolean }) {
  const [s, set] = useOptimistic({ votes, voted });
  const [, start] = useTransition();

  const inner = (
    <>
      <span className="wv-arrow" aria-hidden="true">▲</span>
      <span className="wv-count">{s.votes}</span>
      <span className="wv-label"><T en="Me too" zh="我也想知道" /></span>
    </>
  );

  if (!loggedIn) return <Link className="wish-vote" href="/login">{inner}</Link>;

  return (
    <button
      type="button"
      className={`wish-vote${s.voted ? " on" : ""}`}
      aria-pressed={s.voted}
      onClick={() =>
        start(async () => {
          set({ votes: s.votes + (s.voted ? -1 : 1), voted: !s.voted });
          await toggleWishVote(id, !s.voted);
        })
      }
    >
      {inner}
    </button>
  );
}
