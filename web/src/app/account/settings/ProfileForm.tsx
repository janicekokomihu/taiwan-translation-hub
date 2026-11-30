"use client"; // 需要「邊打字邊預覽」，要用 state

import { useActionState, useState } from "react";
import T from "@/components/T";
import ProfileCard from "@/components/ProfileCard";
import type { Role } from "@/lib/roles";
import { updateProfile, type ProfileState } from "../actions";

type Values = { display_name: string; bio: string; affiliation: string; website: string };

const LIMITS = { display_name: 40, bio: 280, affiliation: 80, website: 200 } as const;

export default function ProfileForm({ initial, role, avatarUrl, coverUrl }: {
  initial: Values; role: Role; avatarUrl: string | null; coverUrl: string | null;
}) {
  // values：表單目前的內容；每打一個字就更新，右邊的預覽卡跟著重畫
  const [values, setValues] = useState<Values>(initial);
  const [state, formAction, pending] = useActionState<ProfileState, FormData>(updateProfile, { status: "idle" });

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const invalid = (f: keyof Values) => state.status === "invalid" && state.field === f;

  return (
    <div className="settings-split">
      <form action={formAction} className="settings-form" noValidate>
        <Field id="display_name" label={<T en="Display name" zh="顯示名稱" />} count={values.display_name.length} max={LIMITS.display_name}
          error={invalid("display_name") && <T en="Required, up to 40 characters." zh="必填，最多 40 字。" />}>
          <input id="display_name" name="display_name" value={values.display_name} onChange={set("display_name")}
            maxLength={LIMITS.display_name} required autoComplete="nickname" aria-invalid={invalid("display_name")} />
        </Field>

        <Field id="bio" label={<T en="Short bio" zh="自我介紹" />} count={values.bio.length} max={LIMITS.bio}
          hint={<T en="What do you study, love, or wonder about Taiwan?" zh="你研究、喜愛或好奇臺灣的什麼？" />}
          error={invalid("bio") && <T en="Up to 280 characters." zh="最多 280 字。" />}>
          <textarea id="bio" name="bio" rows={4} value={values.bio} onChange={set("bio")}
            maxLength={LIMITS.bio} aria-invalid={invalid("bio")} />
        </Field>

        <Field id="affiliation" label={<T en="Affiliation (optional)" zh="所屬單位（選填）" />} count={values.affiliation.length} max={LIMITS.affiliation}
          hint={<T en="A school, group, or job. Leave empty if you prefer." zh="學校、團體或職業；不想填可以留空。" />}
          error={invalid("affiliation") && <T en="Up to 80 characters." zh="最多 80 字。" />}>
          <input id="affiliation" name="affiliation" value={values.affiliation} onChange={set("affiliation")}
            maxLength={LIMITS.affiliation} autoComplete="organization" aria-invalid={invalid("affiliation")} />
        </Field>

        <Field id="website" label={<T en="Website (optional)" zh="個人網站（選填）" />}
          error={invalid("website") && <T en="Please enter a valid web address." zh="請輸入正確的網址。" />}>
          <input id="website" name="website" type="url" inputMode="url" value={values.website} onChange={set("website")}
            maxLength={LIMITS.website} placeholder="https://" autoComplete="url" aria-invalid={invalid("website")} />
        </Field>

        <div className="settings-actions">
          <button className="pill dark" type="submit" disabled={pending}>
            {pending ? <T en="Saving…" zh="儲存中…" /> : <T en="Save profile" zh="儲存個人檔案" />}
          </button>
          {/* role="status"：螢幕閱讀器會念出儲存結果 */}
          <span role="status" className="save-status">
            {state.status === "saved" && <span className="status ok"><T en="Saved" zh="已儲存" /></span>}
            {state.status === "failed" && <span className="status err"><T en="Couldn’t save. Please try again." zh="儲存失敗，請再試一次。" /></span>}
            {state.status === "needs-migration" && (
              <span className="status err"><T en="Database update needed (migration 4)." zh="需要先更新資料庫（Migration 4）。" /></span>
            )}
          </span>
        </div>
      </form>

      {/* 即時預覽：別人在你的公開頁看到的樣子 */}
      <aside className="preview" aria-label="Preview">
        <span className="label"><T en="Live preview" zh="即時預覽" /></span>
        <ProfileCard
          profile={{
            displayName: values.display_name.trim() || null,
            role,
            bio: values.bio.trim() || null,
            affiliation: values.affiliation.trim() || null,
            website: values.website.trim() ? (/^https?:\/\//i.test(values.website.trim()) ? values.website.trim() : `https://${values.website.trim()}`) : null,
            avatarUrl,
            coverUrl,
          }}
        />
        <p className="fine"><T en="Your email is never shown publicly." zh="你的 Email 永遠不會公開。" /></p>
      </aside>
    </div>
  );
}

/** 一個表單欄位：標籤、提示、字數、錯誤訊息排在一起 */
function Field({ id, label, hint, count, max, error, children }: {
  id: string; label: React.ReactNode; hint?: React.ReactNode; count?: number; max?: number;
  error?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={id}>{label}</label>
        {max !== undefined && (
          <span className={`count${count! > max * 0.9 ? " near" : ""}`} aria-hidden="true">{count}/{max}</span>
        )}
      </div>
      {children}
      {hint && !error && <p className="fine">{hint}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
