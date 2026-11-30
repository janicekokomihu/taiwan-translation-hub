"use client";

import { useOptimistic, useTransition } from "react";
import T from "@/components/T";
import { toggleFollow } from "../fun-facts/actions";
import type { Category } from "@/lib/forum";

/** 興趣標籤：點一下追蹤／取消追蹤（樂觀更新，按下去立刻變色） */
export default function FollowChip({ category, following }: { category: Category; following: boolean }) {
  const [on, setOn] = useOptimistic(following);
  const [, startTransition] = useTransition();

  return (
    <button
      type="button"
      className={`follow-chip${on ? " on" : ""}`}
      aria-pressed={on}
      onClick={() =>
        startTransition(async () => {
          setOn(!on);
          await toggleFollow(category.slug, !on);
        })
      }
    >
      <span aria-hidden="true">{on ? "✓" : category.emoji}</span> <T en={category.en} zh={category.zh} />
    </button>
  );
}
