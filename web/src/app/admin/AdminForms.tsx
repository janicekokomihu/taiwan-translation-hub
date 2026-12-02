"use client"; // 送出狀態、角色選單

import { useActionState } from "react";
import T from "@/components/T";
import { t } from "@/i18n/dict";
import { useLang } from "@/i18n/useLang";
import { ROLES, ROLE_LABELS, type Role } from "@/lib/roles";
import { changeRole, reviewApplication, type AdminState } from "./actions";

/** 核准／婉拒一份申請，可以附上一段給申請人的話 */
export function ReviewForm({ id }: { id: number }) {
  const lang = useLang();
  const [state, action, pending] = useActionState<AdminState, FormData>(reviewApplication, { status: "idle" });
  return (
    <form action={action} className="review-form">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`note-${id}`}><T en="Note to the applicant (optional)" zh="給申請人的話（選填）" /></label>
      <input id={`note-${id}`} name="note" maxLength={1000} placeholder={t(lang, "Note to the applicant (optional)", "給申請人的話（選填）")} />
      <div className="review-buttons">
        <button className="pill dark" type="submit" name="decision" value="approve" disabled={pending}><T en="Approve" zh="核准" /></button>
        <button className="pill line" type="submit" name="decision" value="decline" disabled={pending}><T en="Decline" zh="婉拒" /></button>
      </div>
      {state.status === "failed" && <p className="status err" role="alert">{state.message ?? <T en="Couldn’t save. Try again." zh="儲存失敗，請再試一次。" />}</p>}
    </form>
  );
}

/** 變更一位成員的角色：只列出「我能指派」的角色 */
export function RoleForm({ target, current, assignable }: { target: string; current: Role; assignable: Role[] }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(changeRole, { status: "idle" });
  return (
    <form action={action} className="role-form">
      <input type="hidden" name="target" value={target} />
      <label className="sr-only" htmlFor={`role-${target}`}><T en="Role" zh="角色" /></label>
      <select id={`role-${target}`} name="role" defaultValue={current} disabled={pending}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        {ROLES.filter((r) => r === current || assignable.includes(r)).map((r) => (
          <option key={r} value={r}>{ROLE_LABELS[r][0]} · {ROLE_LABELS[r][1]}</option>
        ))}
      </select>
      <span role="status" className="role-status">
        {pending && <T en="Saving…" zh="儲存中…" />}
        {state.status === "done" && !pending && <span className="ok-text">✓</span>}
        {state.status === "failed" && !pending && <span className="err-text">{state.message ?? "✕"}</span>}
      </span>
    </form>
  );
}
