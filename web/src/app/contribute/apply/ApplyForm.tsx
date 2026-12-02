"use client"; // 表單即時字數、送出狀態

import { useActionState, useState } from "react";
import T from "@/components/T";
import { t } from "@/i18n/dict";
import { useLang } from "@/i18n/useLang";
import { applyToWrite, type ApplyState } from "../actions";

const LIMITS = { topics: 500, background: 1500, sample_text: 3000 };

/** 申請成為主筆：想寫什麼、你的背景、（選填）作品連結或一段文字 */
export default function ApplyForm() {
  const lang = useLang();
  const [state, action, pending] = useActionState<ApplyState, FormData>(applyToWrite, { status: "idle" });
  const [v, setV] = useState({ topics: "", background: "", sample_text: "" });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  const bad = (f: ApplyState["field"]) => state.status === "invalid" && state.field === f;

  if (state.status === "sent") {
    return (
      <div className="tile apply-done" role="status">
        <h2><T en="Application sent 🎉" zh="申請已送出 🎉" /></h2>
        <p><T en="A subject advisor will read it and reply here. Once approved, “Start writing” lets you publish signed articles." zh="領域顧問會閱讀並在這裡回覆。核准後，按「開始撰寫」就能發表署名專題。" /></p>
      </div>
    );
  }

  return (
    <form action={action} className="tile apply-form">
      <div className="field">
        <div className="field-top">
          <label htmlFor="topics"><T en="What would you like to write about?" zh="你想寫哪些主題？" /></label>
          <span className="count" aria-hidden="true">{v.topics.length}/{LIMITS.topics}</span>
        </div>
        <textarea id="topics" name="topics" rows={3} maxLength={LIMITS.topics} required value={v.topics} onChange={set("topics")} aria-invalid={bad("topics")}
          placeholder={t(lang, "e.g. Temple festivals in southern Taiwan; how night markets began", "例：南臺灣的廟會；夜市是怎麼開始的")} />
        {bad("topics") && <p className="field-error" role="alert"><T en="Please write 10–500 characters." zh="請寫 10～500 字。" /></p>}
      </div>

      <div className="field">
        <div className="field-top">
          <label htmlFor="background"><T en="Why you? Your background or experience" zh="為什麼是你？你的背景或經驗" /></label>
          <span className="count" aria-hidden="true">{v.background.length}/{LIMITS.background}</span>
        </div>
        <textarea id="background" name="background" rows={5} maxLength={LIMITS.background} required value={v.background} onChange={set("background")} aria-invalid={bad("background")}
          placeholder={t(lang, "Study, work, where you grew up, research, or simply years of curiosity. No degree required.", "求學、工作、成長的地方、研究，或只是多年的好奇心都可以，不需要學歷。")} />
        {bad("background") && <p className="field-error" role="alert"><T en="Please write 10–1,500 characters." zh="請寫 10～1,500 字。" /></p>}
      </div>

      <div className="field">
        <label htmlFor="sample_url"><T en="Link to something you wrote (optional)" zh="你寫過的作品連結（選填）" /></label>
        <input id="sample_url" name="sample_url" type="url" inputMode="url" maxLength={500} placeholder="https://" aria-invalid={bad("sample_url")} />
        {bad("sample_url") ? <p className="field-error" role="alert"><T en="Please enter a full web address." zh="請輸入完整網址。" /></p>
          : <p className="fine"><T en="A blog post, a report, a social post — anything that shows how you write." zh="部落格、報告、社群貼文都可以，能看出你的寫作就好。" /></p>}
      </div>

      <div className="field">
        <div className="field-top">
          <label htmlFor="sample_text"><T en="…or paste a short sample (optional)" zh="……或直接貼一小段文字（選填）" /></label>
          <span className="count" aria-hidden="true">{v.sample_text.length}/{LIMITS.sample_text}</span>
        </div>
        <textarea id="sample_text" name="sample_text" rows={5} maxLength={LIMITS.sample_text} value={v.sample_text} onChange={set("sample_text")} aria-invalid={bad("sample_text")} />
      </div>

      <div className="settings-actions">
        <button className="pill dark" type="submit" disabled={pending}>
          {pending ? <T en="Sending…" zh="送出中…" /> : <T en="Send application" zh="送出申請" />}
        </button>
        <span className="fine"><T en="Only advisors and administrators see your application." zh="只有領域顧問與管理員看得到你的申請。" /></span>
      </div>
      {state.status === "already" && <p className="status err" role="alert"><T en="You already have an application in review, or you’re already a lead author." zh="你已經有一份審核中的申請，或你已經是主筆了。" /></p>}
      {state.status === "login" && <p className="status err" role="alert"><T en="Please log in first." zh="請先登入。" /></p>}
      {state.status === "failed" && <p className="status err" role="alert"><T en="Couldn’t send. Try again." zh="送出失敗，請再試一次。" /></p>}
      {state.status === "needs-migration" && <p className="status err" role="alert"><T en="Applications aren’t set up yet (migration 10)." zh="申請功能尚未設定（Migration 10）。" /></p>}
    </form>
  );
}
