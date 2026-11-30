import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import FeedTabs from "@/components/FeedTabs";
import ArticlePost from "@/components/articles/ArticlePost";
import FactCard, { NeedsMigration } from "@/components/forum/FactCard";
import FollowChip from "../for-you/FollowChip";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getFollows, listFacts } from "@/lib/forum";
import { listArticles } from "@/lib/articles";
import { getFollowedAuthors } from "@/lib/follows";
import { requestTime } from "@/lib/time";

export const metadata: Metadata = { title: "Following · 追蹤中" };

export default function FollowingPage() {
  return (
    <main className="wrap following">
      <FeedTabs current="following" />
      <Suspense fallback={<p className="muted" style={{ padding: "32px 0" }}><T en="Loading…" zh="載入中…" /></p>}>
        <Feed />
      </Suspense>
    </main>
  );
}

async function Feed() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="empty">
        <p><b><T en="Follow writers and topics you love." zh="追蹤你喜歡的作者和主題。" /></b></p>
        <p className="muted"><T en="Log in to see their newest posts here, all in one place." zh="登入後，他們的最新貼文都會集中在這裡。" /></p>
        <div className="cta"><Link className="pill dark" href="/login"><T en="Log in" zh="登入" /></Link></div>
      </div>
    );
  }

  const [authors, topics, cats] = await Promise.all([getFollowedAuthors(user.id), getFollows(user.id), getCategories()]);
  if (!cats.ok) return <NeedsMigration />;

  const following = { authorIds: [...authors], categories: [...topics] };
  const nothingFollowed = following.authorIds.length === 0 && following.categories.length === 0;

  if (nothingFollowed) {
    return (
      <div className="tile follow-start">
        <h1 className="fy-title"><T en="You’re not following anything yet" zh="你還沒有追蹤任何東西" /></h1>
        <p className="muted"><T en="Start with a few topics. To follow a writer, tap Follow on their profile or posts." zh="先從幾個主題開始吧。想追蹤作者，在他們的個人頁或貼文上按「追蹤」。" /></p>
        <div className="follow-chips">
          {cats.data.map((c) => <FollowChip key={c.slug} category={c} following={false} />)}
        </div>
      </div>
    );
  }

  const [articles, facts] = await Promise.all([
    listArticles({ userId: user.id, following, limit: 30 }),
    listFacts({ userId: user.id, following, limit: 40 }),
  ]);
  if (!articles.ok && !facts.ok) return <NeedsMigration />;

  // 文章與 Fun Fact 混在一起，依時間由新到舊排列
  const items = [
    ...(articles.ok ? articles.data.map((a) => ({ kind: "article" as const, at: a.createdAt, a })) : []),
    ...(facts.ok ? facts.data.map((f) => ({ kind: "fact" as const, at: f.createdAt, f })) : []),
  ].sort((x, y) => y.at.localeCompare(x.at));

  const now = requestTime();

  return (
    <div className="following-feed">
      <p className="muted following-summary">
        <T
          en={`Newest posts from ${following.authorIds.length} writer${following.authorIds.length === 1 ? "" : "s"} and ${following.categories.length} topic${following.categories.length === 1 ? "" : "s"} you follow.`}
          zh={`你追蹤的 ${following.authorIds.length} 位作者、${following.categories.length} 個主題的最新貼文。`}
        />{" "}
        <Link className="text-link" href="/account#following"><T en="Manage" zh="管理" /></Link>
      </p>
      {items.length === 0 ? (
        <div className="empty"><p><T en="No new posts yet from what you follow." zh="你追蹤的作者和主題還沒有新貼文。" /></p></div>
      ) : (
        items.map((it) =>
          it.kind === "article" ? (
            <ArticlePost key={`a${it.a.id}`} article={it.a} now={now} loggedIn />
          ) : (
            <FactCard key={`f${it.f.id}`} fact={it.f} now={now} loggedIn />
          ),
        )
      )}
    </div>
  );
}
