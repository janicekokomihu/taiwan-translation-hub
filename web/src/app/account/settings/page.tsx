import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { getCurrentUser } from "@/lib/auth";
import { publicImageUrl } from "@/lib/media";
import { signOut, signOutEverywhere } from "../actions";
import ProfileForm from "./ProfileForm";
import ImageUploader from "./ImageUploader";
import PreferencesPanel from "./PreferencesPanel";

export const metadata: Metadata = { title: "Profile settings · 個人檔案設定" };

export default function SettingsPage() {
  return (
    <main>
      <PageIntro
        eyebrow={<T en="Settings" zh="設定" />}
        title={<T en="Your profile" zh="你的個人檔案" />}
        lead={<T en="How you appear to others, and how the site looks for you." zh="別人看到的你，以及網站在你眼中的樣子。" />}
      />
      <Suspense fallback={<div className="wrap"><p className="muted"><T en="Loading your settings…" zh="正在載入設定…" /></p></div>}>
        <SettingsContent />
      </Suspense>
    </main>
  );
}

/** 需要知道「你是誰」的部分，所以包在 Suspense 裡 */
async function SettingsContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const avatarUrl = publicImageUrl(user.avatarPath);
  const coverUrl = publicImageUrl(user.coverPath);

  return (
    <div className="wrap settings">
      {/* 左側小目錄：點了跳到對應區塊 */}
      <nav className="settings-nav" aria-label="Settings sections">
        <a href="#images"><T en="Pictures" zh="圖片" /></a>
        <a href="#profile"><T en="Public profile" zh="公開資料" /></a>
        <a href="#prefs"><T en="Preferences" zh="偏好設定" /></a>
        <a href="#security"><T en="Sign-in & security" zh="登入與安全" /></a>
        <Link href={`/people/${user.id}`} className="text-link"><T en="View public page ↗" zh="查看公開頁 ↗" /></Link>
      </nav>

      <div className="settings-main">
        <section id="images" className="tile settings-block" aria-labelledby="images-title">
          <h2 id="images-title"><T en="Pictures" zh="圖片" /></h2>
          <p className="muted"><T en="Add a face and a mood to your profile." zh="幫你的個人頁加上一張臉、一種氛圍。" /></p>
          <ImageUploader kind="cover" userId={user.id} currentUrl={coverUrl} />
          <ImageUploader kind="avatar" userId={user.id} currentUrl={avatarUrl} />
        </section>

        <section id="profile" className="tile settings-block" aria-labelledby="profile-title">
          <h2 id="profile-title"><T en="Public profile" zh="公開資料" /></h2>
          <p className="muted"><T en="Shown next to your articles, cards, and posts." zh="會顯示在你的專題、知識卡與貼文旁。" /></p>
          <ProfileForm
            role={user.role}
            avatarUrl={avatarUrl}
            coverUrl={coverUrl}
            initial={{
              display_name: user.displayName ?? "",
              bio: user.bio ?? "",
              affiliation: user.affiliation ?? "",
              website: user.website ?? "",
            }}
          />
        </section>

        <section id="prefs" className="tile settings-block" aria-labelledby="prefs-title">
          <h2 id="prefs-title"><T en="Preferences" zh="偏好設定" /></h2>
          <PreferencesPanel />
        </section>

        <section id="security" className="tile settings-block" aria-labelledby="security-title">
          <h2 id="security-title"><T en="Sign-in & security" zh="登入與安全" /></h2>
          <dl className="meta-list">
            <div>
              <dt><T en="Email" zh="Email" /></dt>
              <dd>{user.email} <span className="fine">· <T en="private, used only to log in" zh="不公開，只用來登入" /></span></dd>
            </div>
            <div>
              <dt><T en="Login" zh="登入方式" /></dt>
              <dd><T en="Email link (no password)" zh="Email 驗證連結（不需密碼）" /></dd>
            </div>
          </dl>
          <div className="actions" style={{ marginTop: 20 }}>
            {/* 用 form 呼叫 Server Action：就算 JavaScript 還沒載入，按鈕也能運作 */}
            <form action={signOut}><button className="pill line" type="submit"><T en="Log out" zh="登出" /></button></form>
            <form action={signOutEverywhere}>
              <button className="pill quiet" type="submit"><T en="Log out on all devices" zh="登出所有裝置" /></button>
            </form>
          </div>
          <p className="fine" style={{ marginTop: 10 }}>
            <T en="Used a shared computer? “Log out on all devices” ends every session." zh="用過公用電腦？「登出所有裝置」會結束所有登入狀態。" />
          </p>
        </section>
      </div>
    </div>
  );
}
