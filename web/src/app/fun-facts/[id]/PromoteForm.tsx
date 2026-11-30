"use client";

import { useActionState } from "react";
import T from "@/components/T";
import { promoteFact, type PromoteState } from "../actions";

/** 審閱者專用：附上可靠出處，把這則 Fun Fact 標記為「已查證、可升級為知識卡」 */
export default function PromoteForm({ factId }: { factId: number }) {
  const [state, formAction, pending] = useActionState<PromoteState, FormData>(promoteFact.bind(null, factId), { status: "idle" });

  return (
    <form action={formAction} className="promote-form">
      <label htmlFor="source"><T en="Reviewer: source URL" zh="審閱者：出處網址" /></label>
      <div className="field-row">
        <input id="source" name="source" type="url" inputMode="url" required placeholder="https://" />
        <button className="pill dark" type="submit" disabled={pending}><T en="Mark verified" zh="標記已查證" /></button>
      </div>
      {state.status === "invalid" && <p className="field-error" role="alert"><T en="Please enter a full web address." zh="請輸入完整網址。" /></p>}
      {state.status === "forbidden" && <p className="field-error" role="alert"><T en="Only reviewers can do this." zh="只有審閱者可以這樣做。" /></p>}
      {state.status === "failed" && <p className="field-error" role="alert"><T en="Couldn’t save. Try again." zh="儲存失敗，請再試一次。" /></p>}
    </form>
  );
}
