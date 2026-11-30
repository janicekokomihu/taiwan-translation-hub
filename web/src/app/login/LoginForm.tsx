"use client"; // 需要顯示「寄送中」「已寄出」等即時狀態

import { useActionState } from "react";
import T from "@/components/T";
import { sendMagicLink, type LoginState } from "./actions";

export default function LoginForm({ linkError }: { linkError: boolean }) {
  // useActionState：送出表單時呼叫 sendMagicLink，並記住它回傳的結果（state）
  // pending 在等待伺服器回應時是 true，可以用來顯示「寄送中…」
  const [state, formAction, pending] = useActionState<LoginState, FormData>(sendMagicLink, {
    status: "idle",
  });

  if (state.status === "sent") {
    return (
      <div className="notice ok">
        <p><strong><T en="Check your inbox 📬" zh="請查看信箱 📬" /></strong></p>
        <p>
          <T
            en={<>We sent a login link to <b>{state.email}</b>. Open it in this browser to finish logging in.</>}
            zh={<>登入連結已寄到 <b>{state.email}</b>，請用<b>這個瀏覽器</b>打開信裡的連結完成登入。</>}
          />
        </p>
        <p className="muted"><T en="Can’t find it? Check your spam folder." zh="找不到信？看看垃圾郵件匣。" /></p>
      </div>
    );
  }

  return (
    <form action={formAction} className="form">
      {linkError && (
        <div className="notice err">
          <T en="That login link is invalid or has expired. Please request a new one." zh="登入連結無效或已過期，請重新索取。" />
        </div>
      )}
      {state.status === "error" && (
        <div className="notice err">
          {state.code === "invalid" ? (
            <T en="Please enter a valid email address." zh="請輸入正確的 Email 格式。" />
          ) : (
            <T en="Something went wrong sending the email. Please try again in a moment." zh="寄信時發生問題，請稍後再試。" />
          )}
        </div>
      )}

      {/* label 跟 input 用 htmlFor / id 綁在一起：點文字也能選到輸入框，螢幕閱讀器也讀得到 */}
      <label htmlFor="email"><T en="Email" zh="電子郵件" /></label>
      <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />

      <button className="btn primary" type="submit" disabled={pending}>
        {pending ? <T en="Sending…" zh="寄送中…" /> : <T en="Send me a login link" zh="寄給我登入連結" />}
      </button>
      <p className="muted">
        <T
          en="No password needed. New here? The same link creates your account."
          zh="不需要密碼。第一次來？同一個連結會自動幫你建立帳號。"
        />
      </p>
    </form>
  );
}
