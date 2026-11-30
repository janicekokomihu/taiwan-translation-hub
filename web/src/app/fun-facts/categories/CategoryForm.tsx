"use client";

import { useActionState, useEffect, useRef } from "react";
import T from "@/components/T";
import { addCategory, type CategoryState } from "../actions";

export default function CategoryForm() {
  const [state, formAction, pending] = useActionState<CategoryState, FormData>(addCategory, { status: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status === "done") formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="settings-form">
      <div className="field">
        <label htmlFor="name_en"><T en="English name" zh="英文名稱" /></label>
        <input id="name_en" name="name_en" maxLength={40} required placeholder="Food & Drink" />
      </div>
      <div className="field">
        <label htmlFor="name_zh"><T en="Chinese name" zh="中文名稱" /></label>
        <input id="name_zh" name="name_zh" maxLength={20} required placeholder="飲食" />
      </div>
      <div className="field">
        <label htmlFor="slug"><T en="URL code" zh="網址代號" /></label>
        <input id="slug" name="slug" maxLength={32} required pattern="[a-z0-9-]{2,32}" placeholder="food-drink" aria-describedby="slug-hint" />
        <p id="slug-hint" className="fine"><T en="Lowercase letters, numbers, and dashes. Used in links." zh="小寫英文、數字與連字號，會出現在網址裡。" /></p>
      </div>
      <div className="field">
        <label htmlFor="emoji"><T en="Emoji" zh="表情符號" /></label>
        <input id="emoji" name="emoji" maxLength={8} placeholder="🍜" />
      </div>
      <div className="settings-actions">
        <button className="pill dark" type="submit" disabled={pending}><T en="Add category" zh="新增類別" /></button>
        <span role="status">
          {state.status === "done" && <span className="status ok"><T en="Added" zh="已新增" /></span>}
          {state.status === "exists" && <span className="status err"><T en="That URL code is taken." zh="這個網址代號已被使用。" /></span>}
          {state.status === "invalid" && <span className="status err"><T en="Please check each field." zh="請檢查各欄位。" /></span>}
          {state.status === "forbidden" && <span className="status err"><T en="Reviewers only." zh="僅限審閱者。" /></span>}
          {state.status === "failed" && <span className="status err"><T en="Couldn’t save." zh="儲存失敗。" /></span>}
        </span>
      </div>
    </form>
  );
}
