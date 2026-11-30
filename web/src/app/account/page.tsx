import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { getCurrentUser } from "@/lib/auth";
import { ROLES, ROLE_LABELS, ACTION_LABELS, PERMISSIONS, can, type Action } from "@/lib/roles";
import { signOut } from "./actions";
import NameForm from "./NameForm";

export const metadata: Metadata = { title: "My Account · 我的帳號" };

export default function AccountPage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="wrap hero small">
            <p className="muted"><T en="Loading your account…" zh="正在載入你的帳號…" /></p>
          </div>
        }
      >
        <AccountContent />
      </Suspense>
    </main>
  );
}

/** 需要知道「你是誰」的部分，所以包在 Suspense 裡 */
async function AccountContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login"); // 這一頁只有登入的人能看

  const [roleEn, roleZh] = ROLE_LABELS[user.role];
  const name = user.displayName;

  return (
    <>
      <PageIntro
        emoji="👋"
        eyebrow={<T en="My Account" zh="我的帳號" />}
        title={name ? <T en={`Hi, ${name}!`} zh={`嗨，${name}！`} /> : <T en="Welcome!" zh="歡迎！" />}
        lead={<T en={<>Logged in as <strong>{user.email}</strong> (only you can see this).</>} zh={<>你以 <strong>{user.email}</strong> 登入（只有你看得到）。</>} />}
      >
        <span className="badge" style={{ fontSize: 15 }}>
          <T en={`Role: ${roleEn}`} zh={`角色：${roleZh}`} />
        </span>
      </PageIntro>

      <section>
        <div className="wrap grid g3">
          <div className="card">
            <h3><T en="Your public name" zh="你的公開名稱" /></h3>
            <p style={{ marginBottom: 14 }}>
              <T en="Shown on your articles, cards, and forum posts. Your email stays private." zh="會顯示在你的專題、知識卡與論壇發文上；Email 不會公開。" />
            </p>
            <NameForm current={name} />
          </div>

          <div className="card">
            <h3><T en="What you can do" zh="你可以做什麼" /></h3>
            <ul className="perm-list">
              {(Object.keys(PERMISSIONS) as Action[]).map((action) => {
                const ok = can(user.role, action);
                const [en, zh] = ACTION_LABELS[action];
                return (
                  <li key={action} className={ok ? "yes" : "no"}>
                    <span aria-hidden="true">{ok ? "✅" : "🔒"}</span>
                    <span><T en={en} zh={zh} /></span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card">
            <h3><T en="The role ladder" zh="角色階梯" /></h3>
            <p style={{ marginBottom: 10 }}>
              <T en="Each role can do everything below it. Roles are assigned by subject advisors." zh="每個角色都能做下一階的所有事。角色由領域顧問指派。" />
            </p>
            <ol className="ladder">
              {[...ROLES].reverse().map((r) => (
                <li key={r} className={r === user.role ? "me" : undefined}>
                  <T en={ROLE_LABELS[r][0]} zh={ROLE_LABELS[r][1]} />
                  {r === user.role && <span className="you"><T en="you" zh="你" /></span>}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="wrap">
          {/* 用 form 呼叫 Server Action：就算 JavaScript 還沒載入，按鈕也能運作 */}
          <form action={signOut} style={{ marginTop: 28 }}>
            <button className="btn ghost" type="submit"><T en="Log out" zh="登出" /></button>
          </form>
        </div>
      </section>
    </>
  );
}
