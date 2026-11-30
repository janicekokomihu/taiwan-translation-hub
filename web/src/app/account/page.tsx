import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import ProfileCard from "@/components/ProfileCard";
import { getCurrentUser } from "@/lib/auth";
import { publicImageUrl } from "@/lib/media";
import { ROLES, ROLE_LABELS, ACTION_LABELS, PERMISSIONS, can, type Action } from "@/lib/roles";

export const metadata: Metadata = { title: "My Account · 我的帳號" };

export default function AccountPage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="page-intro">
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

  const name = user.displayName;

  return (
    <>
      <PageIntro
        eyebrow={<T en="My account" zh="我的帳號" />}
        title={name ? <T en={`Hi, ${name}!`} zh={`嗨，${name}！`} /> : <T en="Welcome!" zh="歡迎！" />}
        lead={<T en={<>Logged in as <strong>{user.email}</strong> (only you can see this).</>} zh={<>你以 <strong>{user.email}</strong> 登入（只有你看得到）。</>} />}
      >
        <div className="cta">
          <Link className="pill dark" href="/account/settings"><T en="Edit profile" zh="編輯個人檔案" /></Link>
          <Link className="pill line" href={`/people/${user.id}`}><T en="View public page" zh="查看公開頁" /></Link>
        </div>
      </PageIntro>

      <section>
        <div className="wrap bento">
          <div className="tile account-card">
            <span className="label"><T en="How others see you" zh="別人看到的你" /></span>
            <ProfileCard
              profile={{
                displayName: user.displayName,
                role: user.role,
                bio: user.bio,
                affiliation: user.affiliation,
                website: user.website,
                avatarUrl: publicImageUrl(user.avatarPath),
                coverUrl: publicImageUrl(user.coverPath),
              }}
            />
          </div>

          <div className="tile account-perms">
            <span className="label"><T en="What you can do" zh="你可以做什麼" /></span>
            <ul className="perm-list">
              {(Object.keys(PERMISSIONS) as Action[]).map((action) => {
                const ok = can(user.role, action);
                const [en, zh] = ACTION_LABELS[action];
                return (
                  <li key={action} className={ok ? "yes" : "no"}>
                    <span className="perm-icon" aria-hidden="true">{ok ? "✓" : "–"}</span>
                    <span><T en={en} zh={zh} /></span>
                    <span className="sr-only">{ok ? "allowed" : "not allowed"}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="tile account-ladder">
            <span className="label"><T en="The role ladder" zh="角色階梯" /></span>
            <ol className="ladder">
              {[...ROLES].reverse().map((r) => (
                <li key={r} className={r === user.role ? "me" : undefined}>
                  <T en={ROLE_LABELS[r][0]} zh={ROLE_LABELS[r][1]} />
                  {r === user.role && <span className="you"><T en="you" zh="你" /></span>}
                </li>
              ))}
            </ol>
            <p className="fine" style={{ marginTop: 12 }}>
              <T en="Each role can do everything below it. Roles are assigned by subject advisors." zh="每個角色都能做下一階的所有事。角色由領域顧問指派。" />
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
