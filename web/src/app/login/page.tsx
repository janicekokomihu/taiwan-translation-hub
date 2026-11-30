import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { createClient } from "@/lib/supabase/server";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Log in · 登入" };

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main>
      {/* 標題區不需要知道使用者是誰，可以事先產生好 */}
      <PageIntro
        emoji="🔑"
        eyebrow={<T en="Log in" zh="登入" />}
        title={<T en="Join the Hub" zh="加入轉譯站" />}
        lead={<T en="Log in to write articles, edit knowledge cards, and share fun facts." zh="登入後就能撰寫專題、編輯知識卡、分享 Fun Fact。" />}
      />
      <section>
        <div className="wrap">
          <Suspense fallback={<p className="muted"><T en="Loading…" zh="載入中…" /></p>}>
            <LoginGate searchParams={props.searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

/** 讀 cookie 與網址參數的部分：已登入就轉去帳號頁，否則顯示登入表單 */
async function LoginGate({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) redirect("/account");

  // 網址若是 /login?error=link，表示登入連結失效
  const { error } = await searchParams;
  return <LoginForm linkError={error === "link"} />;
}
