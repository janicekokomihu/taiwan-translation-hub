import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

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
  // getClaims() 會驗證登入憑證是真的（不是偽造的），才回傳使用者資料
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  // 沒登入就送去登入頁：這一頁只有登入的人能看
  if (!claims) redirect("/login");

  const email = typeof claims.email === "string" ? claims.email : "";

  return (
    <>
      <PageIntro
        eyebrow={<T en="My Account" zh="我的帳號" />}
        title={<T en="Welcome! 👋" zh="歡迎！👋" />}
        lead={<T en={<>You’re logged in as <strong>{email}</strong>.</>} zh={<>你目前以 <strong>{email}</strong> 登入。</>} />}
      />
      <section>
        <div className="wrap">
          <div className="grid g3">
            <div className="card">
              <h3><T en="Your role" zh="你的角色" /></h3>
              <p><T en="Reader (roles and permissions are coming next)" zh="讀者（角色與權限功能下一步製作）" /></p>
            </div>
            <div className="card">
              <h3><T en="Your contributions" zh="你的貢獻" /></h3>
              <p><T en="Articles, cards, and fun facts you write will appear here." zh="你寫的專題、知識卡與 Fun Fact 會列在這裡。" /></p>
            </div>
          </div>
          {/* 用 form 呼叫 Server Action：就算 JavaScript 還沒載入，按鈕也能運作 */}
          <form action={signOut} style={{ marginTop: 28 }}>
            <button className="btn ghost" type="submit"><T en="Log out" zh="登出" /></button>
          </form>
        </div>
      </section>
    </>
  );
}
