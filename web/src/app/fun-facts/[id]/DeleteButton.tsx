"use client";

import { useTransition } from "react";
import T from "@/components/T";
import { deleteFact } from "../actions";

/** 刪除貼文：刪掉就救不回來，所以先跳出確認視窗 */
export default function DeleteButton({ factId }: { factId: number }) {
  const [pending, startTransition] = useTransition();

  function onClick() {
    const lang = document.documentElement.lang;
    const msg = lang === "en" ? "Delete this post and its photo? This can’t be undone." : "確定要刪除這則貼文和照片嗎？刪除後無法復原。";
    if (!window.confirm(msg)) return;
    startTransition(() => deleteFact(factId));
  }

  return (
    <button type="button" className="pill quiet danger" onClick={onClick} disabled={pending}>
      {pending ? <T en="Deleting…" zh="刪除中…" /> : <T en="Delete" zh="刪除" />}
    </button>
  );
}
