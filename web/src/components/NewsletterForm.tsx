"use client";

import { useActionState } from "react";
import T from "./T";
import { subscribe, type SubscribeState } from "@/app/newsletter-actions";

export default function NewsletterForm() {
  const [state, formAction, pending] = useActionState<SubscribeState, FormData>(subscribe, {
    status: "idle",
  });

  if (state.status === "done") {
    return (
      <p className="status ok" role="status">
        <T en="You’re on the list. Thanks for following along!" zh="訂閱成功，謝謝你的關注！" />
      </p>
    );
  }

  return (
    <form action={formAction} className="inline-form">
      {/* label 永遠看得到，不只靠 placeholder 說明欄位用途 */}
      <label htmlFor="newsletter-email"><T en="Email address" zh="電子郵件" /></label>
      <div className="field-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-describedby="newsletter-note"
        />
        <button className="pill dark" type="submit" disabled={pending}>
          {pending ? <T en="Subscribing…" zh="訂閱中…" /> : <T en="Subscribe" zh="訂閱" />}
        </button>
      </div>
      {state.status === "invalid" && (
        <p className="status err" role="alert"><T en="Please enter a valid email address." zh="請輸入正確的 Email 格式。" /></p>
      )}
      {state.status === "failed" && (
        <p className="status err" role="alert"><T en="Something went wrong. Please try again later." zh="發生問題，請稍後再試。" /></p>
      )}
      <p id="newsletter-note" className="fine">
        <T
          en="We only use your email to send project updates, never share it, and you can ask us to remove it at any time."
          zh="Email 只用來寄送計畫近況，絕不轉給他人；你隨時可以要求刪除。"
        />
      </p>
    </form>
  );
}
