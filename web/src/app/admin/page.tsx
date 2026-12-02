import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import TimeAgo from "@/components/TimeAgo";
import { Avatar } from "@/components/ProfileCard";
import { getCurrentUser } from "@/lib/auth";
import { ROLES, ROLE_LABELS, can, type Role } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";
import { publicImageUrl } from "@/lib/media";
import { requestTime } from "@/lib/time";
import { ReviewForm, RoleForm } from "./AdminForms";

export const metadata: Metadata = { title: "Admin · 管理", robots: { index: false } };

type AppRow = {
  id: number; topics: string; background: string; sample_url: string | null; sample_text: string | null; created_at: string;
  applicant: { id: string; display_name: string | null; avatar_path: string | null } | null;
};
type Member = { id: string; display_name: string | null; role: string; avatar_path: string | null; created_at: string };

export default function AdminPage() {
  return (
    <main>
      <PageIntro
        eyebrow={<T en="Admin" zh="管理" />}
        title={<T en="Community admin" zh="社群管理" />}
        lead={<T en="Review writer applications and assign roles, all on the web." zh="在網頁上審核主筆申請、指派角色。" />}
      />
      <section>
        <div className="wrap admin-wrap">
          <Suspense fallback={<p className="muted"><T en="Loading…" zh="載入中…" /></p>}>
            <AdminBody />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

/** 我能指派哪些角色（畫面用；真正的檢查在資料庫函式 set_member_role） */
function assignableBy(me: Role): Role[] {
  if (me === "admin") return [...ROLES];
  if (me === "advisor") return ROLES.filter((r) => ROLES.indexOf(r) < ROLES.indexOf("advisor"));
  return [];
}

async function AdminBody() {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "review")) {
    return (
      <div className="tile apply-done">
        <h2><T en="Reviewers and above only" zh="僅限審閱者以上" /></h2>
        <p className="muted"><T en="This page is for reviewers, subject advisors, and administrators." zh="這個頁面給審閱者、領域顧問與管理員使用。" /></p>
        <div><Link className="pill line" href="/contribute"><T en="How to contribute" zh="如何參與共編" /></Link></div>
      </div>
    );
  }

  const supabase = await createClient();
  const now = requestTime();
  const [apps, members] = await Promise.all([
    supabase
      .from("writer_applications")
      .select("id, topics, background, sample_url, sample_text, created_at, applicant:profiles!writer_applications_user_id_fkey ( id, display_name, avatar_path )")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .returns<AppRow[]>(),
    supabase.from("profiles").select("id, display_name, role, avatar_path, created_at").order("created_at", { ascending: true }).limit(500).returns<Member[]>(),
  ]);
  const canDecide = can(user.role, "approveWriters");
  const assignable = assignableBy(user.role);
  // 依角色由高到低排列，同角色依加入時間
  const sorted = (members.data ?? []).slice().sort((a, b) => ROLES.indexOf(b.role as Role) - ROLES.indexOf(a.role as Role));

  return (
    <>
      <div className="admin-section">
        <h2><T en="Writer applications" zh="主筆申請" /> <span className="count-badge">{apps.data?.length ?? 0}</span></h2>
        {apps.error && <p className="status err"><T en="Applications aren’t set up yet (migration 10)." zh="申請功能尚未設定（Migration 10）。" /></p>}
        {apps.data?.length === 0 && <p className="muted"><T en="No applications waiting. 🎉" zh="目前沒有待審核的申請。🎉" /></p>}
        <div className="app-list">
          {apps.data?.map((a) => (
            <article key={a.id} className="tile app-card">
              <header className="app-head">
                <Avatar name={a.applicant?.display_name ?? null} url={publicImageUrl(a.applicant?.avatar_path ?? null)} size={36} />
                <div>
                  {a.applicant ? <Link href={`/people/${a.applicant.id}`}><b>{a.applicant.display_name ?? "—"}</b></Link> : <b>—</b>}
                  <div className="fine"><TimeAgo iso={a.created_at} now={now} /></div>
                </div>
              </header>
              <dl className="app-fields">
                <dt><T en="Wants to write about" zh="想寫的主題" /></dt><dd>{a.topics}</dd>
                <dt><T en="Background" zh="背景" /></dt><dd>{a.background}</dd>
                {a.sample_url && (<><dt><T en="Sample" zh="作品" /></dt><dd><a href={a.sample_url} target="_blank" rel="noopener noreferrer nofollow">{a.sample_url}</a></dd></>)}
                {a.sample_text && (<><dt><T en="Sample text" zh="作品片段" /></dt><dd className="app-sample">{a.sample_text}</dd></>)}
              </dl>
              {canDecide ? <ReviewForm id={a.id} /> : <p className="fine"><T en="Subject advisors and administrators decide." zh="由領域顧問或管理員決定。" /></p>}
            </article>
          ))}
        </div>
      </div>

      <div className="admin-section">
        <h2><T en="Members & roles" zh="成員與角色" /> <span className="count-badge">{sorted.length}</span></h2>
        <p className="fine">
          {user.role === "admin"
            ? <T en="As an administrator you can assign any role. You can’t change your own role." zh="管理員可以指派任何角色；不能變更自己的角色。" />
            : user.role === "advisor"
              ? <T en="As a subject advisor you can assign roles up to reviewer." zh="領域顧問可以指派審閱者以下的角色。" />
              : <T en="Only subject advisors and administrators can change roles." zh="只有領域顧問與管理員可以變更角色。" />}
        </p>
        <ul className="member-list">
          {sorted.map((m) => {
            const role = (ROLES.includes(m.role as Role) ? m.role : "reader") as Role;
            const editable = m.id !== user.id && assignable.length > 0 && (user.role === "admin" || ROLES.indexOf(role) < ROLES.indexOf("advisor"));
            return (
              <li key={m.id}>
                <Avatar name={m.display_name} url={publicImageUrl(m.avatar_path)} size={32} />
                <Link href={`/people/${m.id}`}>{m.display_name ?? <T en="Unnamed member" zh="未命名成員" />}</Link>
                {m.id === user.id && <span className="you"><T en="you" zh="你" /></span>}
                {editable
                  ? <RoleForm target={m.id} current={role} assignable={assignable} />
                  : <span className="badge"><T en={ROLE_LABELS[role][0]} zh={ROLE_LABELS[role][1]} /></span>}
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
