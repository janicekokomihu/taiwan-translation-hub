"use client";

import { useActionState, useEffect, useRef } from "react";
import T from "@/components/T";
import { addReply, type ReplyState } from "../actions";

export default function ReplyForm({ factId }: { factId: number }) {
  // bind：先把 factId 「綁」進 Server Action，表單只需要送出回覆內容
  const [state, formAction, pending] = useActionState<ReplyState, FormData>(addReply.bind(null, factId), { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);

  // 送出成功後清空輸入框
  useEffect(() => {
    if (state.status === "sent") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="reply-form">
      <label htmlFor="reply-body" className="sr-only"><T en="Your reply" zh="你的回覆" /></label>
      <textarea id="reply-body" name="body" rows={3} maxLength={1000} required placeholder="…" />
      <div className="settings-actions">
        <button className="pill dark" type="submit" disabled={pending}>
          {pending ? <T en="Sending…" zh="送出中…" /> : <T en="Reply" zh="回覆" />}
        </button>
        {state.status === "invalid" && <span className="field-error" role="alert"><T en="1–1,000 characters." zh="1～1,000 個字。" /></span>}
        {state.status === "failed" && <span className="field-error" role="alert"><T en="Couldn’t send. Try again." zh="送出失敗，請再試一次。" /></span>}
      </div>
    </form>
  );
}
