"use client";

import { useOptimistic, useTransition } from "react";
import Link from "next/link";
import T from "./T";

/**
 * 追蹤按鈕（作者、主題共用）。樂觀更新：按下去立刻變成「追蹤中」，伺服器在背景存檔。
 * action：要呼叫的 Server Action（toggleAuthorFollow 或 toggleFollow）
 */
export default function FollowButton({ id, following, loggedIn, action, kind = "author", compact = false }: {
  id: string;
  following: boolean;
  loggedIn: boolean;
  action: (id: string, follow: boolean) => Promise<void>;
  kind?: "author" | "topic";
  compact?: boolean;
}) {
  const [on, setOn] = useOptimistic(following);
  const [, startTransition] = useTransition();
  const cls = `pill follow-btn${on ? " on" : ""}${compact ? " compact" : ""}`;
  const label = kind === "topic"
    ? <T en="Follow topic" zh="追蹤主題" />
    : <T en="Follow" zh="追蹤" />;

  if (!loggedIn) {
    return <Link className={cls} href="/login">{label}</Link>;
  }

  return (
    <button
      type="button"
      className={cls}
      aria-pressed={on}
      onClick={() =>
        startTransition(async () => {
          setOn(!on);
          await action(id, !on);
        })
      }
    >
      {on ? <><span aria-hidden="true">✓</span> <T en="Following" zh="追蹤中" /></> : <><span aria-hidden="true">＋</span> {label}</>}
    </button>
  );
}
