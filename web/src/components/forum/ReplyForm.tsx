"use client";

import { t } from "@/i18n/dict";
import { useLang } from "@/i18n/useLang";
import { useActionState, useEffect, useRef } from "react";
import T from "@/components/T";

type State = { status: "idle" | "sent" | "invalid" | "failed" };

/**
 * 回覆／留言輸入框（Fun Fact 與文章共用）。
 * action：已經「綁好」貼文 id 的 Server Action（在伺服器元件用 .bind(null, id) 產生）
 */
export default function ReplyForm({ action, label = ["Reply", "回覆"] }: {
  action: (prev: State, formData: FormData) => Promise<State>;
  label?: [en: string, zh: string];
}) {
  const lang = useLang();
  const [state, formAction, pending] = useActionState<State, FormData>(action, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);

  // 送出成功後清空輸入框
  useEffect(() => {
    if (state.status === "sent") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="reply-form">
      <label htmlFor="reply-body" className="sr-only"><T en={label[0]} zh={label[1]} /></label>
      <textarea id="reply-body" name="body" rows={3} maxLength={1000} required placeholder={t(lang, "Markdown supported", "支援 Markdown")} />
      <div className="settings-actions">
        <button className="pill dark" type="submit" disabled={pending}>
          {pending ? <T en="Sending…" zh="送出中…" /> : <T en={label[0]} zh={label[1]} />}
        </button>
        {state.status === "invalid" && <span className="field-error" role="alert"><T en="1–1,000 characters." zh="1～1,000 個字。" /></span>}
        {state.status === "failed" && <span className="field-error" role="alert"><T en="Couldn’t send. Try again." zh="送出失敗，請再試一次。" /></span>}
      </div>
    </form>
  );
}
