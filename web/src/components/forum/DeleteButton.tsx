"use client";

import { t } from "@/i18n/dict";
import { useLang } from "@/i18n/useLang";
import { useTransition } from "react";
import T from "@/components/T";

/**
 * 刪除按鈕（Fun Fact 與文章共用）：刪掉就救不回來，所以先跳出確認視窗。
 * action：已經「綁好」貼文 id 的 Server Action
 */
export default function DeleteButton({ action }: { action: () => Promise<void> }) {
  const lang = useLang();
  const [pending, startTransition] = useTransition();

  function onClick() {
    const msg = t(lang, "Delete this post and its photos? This can’t be undone.", "確定要刪除這則貼文和照片嗎？刪除後無法復原。");
    if (!window.confirm(msg)) return;
    startTransition(() => action());
  }

  return (
    <button type="button" className="pill quiet danger" onClick={onClick} disabled={pending}>
      {pending ? <T en="Deleting…" zh="刪除中…" /> : <T en="Delete" zh="刪除" />}
    </button>
  );
}
