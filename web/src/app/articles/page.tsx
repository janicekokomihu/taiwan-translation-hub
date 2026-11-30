import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import { Avatar } from "@/components/ProfileCard";
import ArticlePost from "@/components/articles/ArticlePost";
import { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { listArticles } from "@/lib/articles";
import { publicImageUrl } from "@/lib/media";
import { requestTime } from "@/lib/time";
import { layers } from "@/content/layers";

export const metadata: Metadata = { title: "Articles · 專題文章" };

const articleLayer = layers[0];

export default function ArticlesPage() {
  return (
    <main className="wrap articles">
      <Suspense fallback={<p className="muted" style={{ padding: "48px 0" }}><T en="Loading articles…" zh="正在載入文章…" /></p>}>
        <Feed />
      </Suspense>
    </main>
  );
}

async function Feed() {
  const user = await getCurrentUser();
  const result = await listArticles({ userId: user?.id ?? null });
  const now = requestTime();

  return (
    <div className="articles-layout">
      <div className="articles-feed">
        {/* 發文列：像 FB 的「在想些什麼？」，點了就到撰寫頁 */}
        <Link href={user ? "/write?type=article" : "/login"} className="tile compose-bar">
          <Avatar name={user?.displayName ?? null} url={publicImageUrl(user?.avatarPath)} size={44} />
          <span className="compose-prompt">
            <T en="Share what Taiwan means to you…" zh="分享臺灣對你意味著什麼……" />
          </span>
          <span className="compose-icons" aria-hidden="true">🖼 🔗</span>
        </Link>

        {!result.ok ? (
          <NeedsMigration />
        ) : result.data.length === 0 ? (
          <div className="empty">
            <p><b><T en="No articles yet." zh="還沒有專題文章。" /></b></p>
            <p className="muted"><T en="The first article could be yours: photos, a story, a stance, and sources." zh="第一篇可以是你的：照片、故事、立場與出處。" /></p>
            <div className="cta"><Link className="pill dark" href={user ? "/write?type=article" : "/login"}><T en="Write the first article" zh="寫第一篇專題" /></Link></div>
          </div>
        ) : (
          result.data.map((a) => <ArticlePost key={a.id} article={a} now={now} loggedIn={!!user} />)
        )}
      </div>

      {/* 側欄：這一層的規則 */}
      <aside className="tile articles-side">
        <span className="label"><T en={articleLayer.kind[0]} zh={articleLayer.kind[1]} /></span>
        <h1 className="fy-title"><T en="Articles" zh="專題文章" /></h1>
        <p className="muted"><T en={articleLayer.lead[0]} zh={articleLayer.lead[1]} /></p>
        <ul className="side-rules">
          {articleLayer.points.map(([en, zh]) => <li key={en}><T en={en} zh={zh} /></li>)}
        </ul>
      </aside>
    </div>
  );
}
