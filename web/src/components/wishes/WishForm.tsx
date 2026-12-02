"use client";

import { t } from "@/i18n/dict";
import { useLang } from "@/i18n/useLang";
import { useActionState, useRef, useState } from "react";
import T from "@/components/T";
import { createWish, type WishState } from "@/app/wishes/actions";
import type { Category } from "@/lib/forum";

/** 許願表單：一句話問題＋（選填）補充說明與類別 */
export default function WishForm({ categories }: { categories: Category[] }) {
  const lang = useLang();
  const ref = useRef<HTMLFormElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false); // 補充說明預設收起，表單保持簡潔

  // 送出：呼叫 Server Action，成功後就在同一個流程裡清空表單（不另外用 effect 監看）
  const [state, action, pending] = useActionState<WishState, FormData>(async (prev, formData) => {
    const result = await createWish(prev, formData);
    if (result.status === "sent") {
      ref.current?.reset();
      setQ("");
      setOpen(false);
    }
    return result;
  }, { status: "idle" });

  return (
    <form ref={ref} action={action} className="tile wish-form">
      <label htmlFor="wish-q" className="wish-form-label"><T en="I’d like to know…" zh="我想知道……" /></label>
      <div className="wish-ask">
        <input id="wish-q" name="question" value={q} onChange={(e) => setQ(e.target.value)} maxLength={140} required
          placeholder={t(lang, "Why does Taiwan have so many convenience stores?", "為什麼臺灣的便利商店這麼多？")} />
        <button className="pill dark" type="submit" disabled={pending || q.trim().length < 5}>
          {pending ? <T en="Posting…" zh="送出中…" /> : <T en="Ask" zh="許願" />}
        </button>
      </div>
      <div className="wish-form-foot">
        <span className="count">{q.length}/140</span>
        <button type="button" className="text-link plain" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? <T en="− Hide details" zh="− 收起補充" /> : <T en="+ Add details or a topic" zh="＋ 補充說明或選類別" />}
        </button>
      </div>
      {open && (
        <div className="wish-more">
          <label htmlFor="wish-d" className="sr-only"><T en="Details" zh="補充說明" /></label>
          <textarea id="wish-d" name="details" rows={3} maxLength={1000} placeholder={t(lang, "What made you curious? What have you found so far?", "為什麼會好奇？目前查到什麼？")} />
          <fieldset className="chip-picker" aria-label="Topic">
            {categories.map((c) => (
              <label key={c.slug} className="seg-option small">
                <input type="radio" name="category" value={c.slug} />
                <span><span aria-hidden="true">{c.emoji}</span>&nbsp;<T en={c.en} zh={c.zh} /></span>
              </label>
            ))}
          </fieldset>
        </div>
      )}
      {state.status === "sent" && <p className="status ok" role="status"><T en="Wish posted! Others can now vote for it." zh="願望已送出！其他人現在可以投票支持。" /></p>}
      {state.status === "invalid" && <p className="status err" role="alert"><T en="Questions need 5–140 characters." zh="問題需要 5～140 個字。" /></p>}
      {state.status === "failed" && <p className="status err" role="alert"><T en="Couldn’t post. Please try again." zh="送出失敗，請再試一次。" /></p>}
      {state.status === "needs-migration" && <p className="status err" role="alert"><T en="The wishlist isn’t set up yet (migration 8)." zh="許願區尚未設定（Migration 8）。" /></p>}
    </form>
  );
}
