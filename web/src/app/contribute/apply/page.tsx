import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";
import { withdrawApplication } from "../actions";
import ApplyForm from "./ApplyForm";

export const metadata: Metadata = { title: "Become a writer · 成為主筆" };

type Application = { id: number; topics: string; status: "pending" | "approved" | "declined"; review_note: string | null; created_at: string };

export default function ApplyPage() {
  return (
    <main>
      <PageIntro
        eyebrow={<T en="Contribute · Become a writer" zh="參與共編・成為主筆" />}
        title={<T en="Write signed articles" zh="撰寫署名專題" />}
        lead={<T en="Lead authors write the deepest layer: articles with a clear stance and sources. Tell us what you’d like to write. No Git or coding needed." zh="主筆負責最深的一層：立場清楚、附出處的專題文章。告訴我們你想寫什麼，不需要會 Git 或寫程式。" />}
      />
      <section>
        <div className="wrap apply-wrap">
          <Suspense fallback={<p className="muted"><T en="Loading…" zh="載入中…" /></p>}>
            <ApplyStatus />
          </Suspense>
          <aside className="tile apply-side">
            <span className="label"><T en="What happens next" zh="接下來會怎樣" /></span>
            <ol className="apply-steps">
              <li><b><T en="Apply" zh="申請" /></b> <T en="Two short questions, about 2 minutes." zh="兩個簡短問題，大約 2 分鐘。" /></li>
              <li><b><T en="Review" zh="審核" /></b> <T en="A subject advisor reads it and may reply with a note." zh="領域顧問閱讀申請，可能會留言回覆。" /></li>
              <li><b><T en="Write" zh="撰寫" /></b> <T en="Once approved, your role becomes Lead Author and you can publish right away." zh="核准後你的角色會變成主筆，馬上就能發表。" /></li>
            </ol>
            <p className="fine"><T en="We look for curiosity, care with sources, and respect for other views, not titles." zh="我們看重的是好奇心、對出處的用心、尊重不同觀點，而不是頭銜。" /></p>
            <Link className="text-link" href="/contribute"><T en="← How to contribute" zh="← 如何參與" /></Link>
          </aside>
        </div>
      </section>
    </main>
  );
}

/** 依照登入狀態與申請進度，顯示不同內容 */
async function ApplyStatus() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="tile apply-done">
        <h2><T en="Log in to apply" zh="登入後即可申請" /></h2>
        <p><T en="No password needed. We’ll email you a login link." zh="不需要密碼，我們會寄登入連結到你的信箱。" /></p>
        <div><Link className="pill dark" href="/login"><T en="Log in" zh="登入" /></Link></div>
      </div>
    );
  }
  if (can(user.role, "writeArticle")) {
    return (
      <div className="tile apply-done">
        <h2><T en="You’re already a lead author ✍️" zh="你已經是主筆了 ✍️" /></h2>
        <div><Link className="pill dark" href="/write"><T en="Start writing" zh="開始撰寫" /></Link></div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("writer_applications")
    .select("id, topics, status, review_note, created_at")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) {
    return <p className="status err"><T en="Applications aren’t set up yet (migration 10)." zh="申請功能尚未設定（Migration 10）。" /></p>;
  }
  const latest = (data?.[0] ?? null) as Application | null;

  if (latest?.status === "pending") {
    return (
      <div className="tile apply-done">
        <span className="badge"><T en="In review" zh="審核中" /></span>
        <h2><T en="We’ve got your application" zh="已收到你的申請" /></h2>
        <p className="muted">{latest.topics}</p>
        <form action={withdrawApplication.bind(null, latest.id)}>
          <button className="pill line" type="submit"><T en="Withdraw application" zh="撤回申請" /></button>
        </form>
      </div>
    );
  }

  return (
    <div className="apply-main">
      {latest?.status === "declined" && (
        <div className="status err">
          <T en="Your last application wasn’t approved this time. You’re welcome to apply again." zh="上一次的申請這次沒有通過，歡迎再次申請。" />
          {latest.review_note && <p className="apply-note">“{latest.review_note}”</p>}
        </div>
      )}
      <ApplyForm />
    </div>
  );
}
