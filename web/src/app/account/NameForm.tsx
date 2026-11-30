"use client";

import { useActionState } from "react";
import T from "@/components/T";
import { updateDisplayName, type NameState } from "./actions";

export default function NameForm({ current }: { current: string | null }) {
  const [state, formAction, pending] = useActionState<NameState, FormData>(updateDisplayName, {
    status: "idle",
  });

  return (
    <form action={formAction} className="form">
      <label htmlFor="display_name"><T en="Display name (public)" zh="顯示名稱（公開）" /></label>
      <input
        id="display_name"
        name="display_name"
        defaultValue={current ?? ""}
        maxLength={40}
        required
        placeholder="e.g. 阿明 / Ming"
      />
      <button className="btn primary" type="submit" disabled={pending}>
        {pending ? <T en="Saving…" zh="儲存中…" /> : <T en="Save" zh="儲存" />}
      </button>
      {state.status === "saved" && <div className="notice ok"><T en="Saved! ✨" zh="已儲存！✨" /></div>}
      {state.status === "invalid" && <div className="notice err"><T en="Use 1–40 characters." zh="請輸入 1～40 個字。" /></div>}
      {state.status === "failed" && (
        <div className="notice err">
          <T en="Couldn’t save. Has the database been set up yet?" zh="儲存失敗。資料庫設定好了嗎？" />
        </div>
      )}
    </form>
  );
}
