import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
import { stripMarkdown } from "@/lib/markdown-text";
import LikeButton from "@/components/forum/LikeButton";
import { toggleLike } from "../fun-facts/actions";
import { AuthorLine, NeedsMigration, StatusBadge } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getFollows, listFacts, rankForYou } from "@/lib/forum";
import { requestTime } from "@/lib/time";
import { POST_BUCKET, publicImageUrl } from "@/lib/media";
import FollowChip from "./FollowChip";
import FeedTabs from "@/components/FeedTabs";
import { getFollowedAuthors } from "@/lib/follows";

export const metadata: Metadata = { title: "For You · 為你推薦" };

export default function ForYouPage() {
  return (
    <main className="wrap for-you">
      <FeedTabs current="for-you" />
      <Suspense fallback={<p className="muted" style={{ padding: "48px 0" }}><T en="Finding fun facts for you…" zh="正在為你挑選 Fun Fact…" /></p>}>
        <Feed />
      </Suspense>
    </main>
  );
}

async function Feed() {
  const user = await getCurrentUser();
  const [cats, facts, follows] = await Promise.all([
    getCategories(),
    listFacts({ userId: user?.id ?? null, limit: 100 }),
    getFollows(user?.id ?? null),
  ]);
  const followedAuthors = await getFollowedAuthors(user?.id ?? null);
  if (!cats.ok || !facts.ok) return <NeedsMigration />;

  const now = requestTime();
  const ranked = rankForYou(facts.data, follows, now, followedAuthors).slice(0, 30);

  return (
    <div className="fy-layout">
      {/* 左側：興趣設定 */}
      <aside className="tile fy-side">
        <span className="label"><T en="For You" zh="為你推薦" /></span>
        <h1 className="fy-title"><T en="Your feed" zh="你的動態" /></h1>
        {user ? (
          <>
            <p className="muted"><T en="Pick what you’re into. Posts from these categories rise to the top." zh="選擇你有興趣的主題，這些類別的貼文會排在前面。" /></p>
            <div className="follow-chips">
              {cats.data.map((c) => <FollowChip key={c.slug} category={c} following={follows.has(c.slug)} />)}
            </div>
          </>
        ) : (
          <>
            <p className="muted"><T en="You’re seeing what’s trending. Log in to pick your interests." zh="你看到的是熱門貼文。登入後可以選擇興趣主題。" /></p>
            <Link className="pill line" href="/login"><T en="Log in" zh="登入" /></Link>
          </>
        )}
        <p className="fine fy-how">
          <T
            en="How it’s ranked: followed categories first, then likes, replies, and freshness. Verified facts get a small boost."
            zh="排序方式：追蹤的類別優先，再看按讚、回覆與新鮮度；已查證的貼文會稍微加分。"
          />
        </p>
      </aside>

      {/* 右側：一次一則、會「吸附」的動態牆 */}
      {ranked.length === 0 ? (
        <div className="empty fy-empty">
          <p><b><T en="Nothing to show yet." zh="目前還沒有內容。" /></b></p>
          <div className="cta"><Link className="pill dark" href={user ? "/write?type=fact" : "/login"}><T en="Share the first fun fact" zh="分享第一則 Fun Fact" /></Link></div>
        </div>
      ) : (
        <div className="fy-feed" aria-label="For You feed">
          {ranked.map((f, i) => {
            const img = publicImageUrl(f.imagePath, POST_BUCKET);
            return (
              <article key={f.id} className={`fy-slide${img ? " has-image" : ""}`} aria-posinset={i + 1} aria-setsize={ranked.length}>
                {img ? (
                  <Image src={img} alt={f.imageAlt ?? ""} fill sizes="(max-width: 820px) 100vw, 720px" priority={i === 0} className="fy-bg" />
                ) : (
                  // 沒有圖片的貼文：用大大的類別符號當視覺
                  <span className="fy-glyph" aria-hidden="true">{f.category?.emoji ?? "✦"}</span>
                )}
                <div className="fy-content">
                  <div className="fact-top">
                    {f.category && <span className="cat-chip static"><span aria-hidden="true">{f.category.emoji}</span> <T en={f.category.en} zh={f.category.zh} /></span>}
                    <StatusBadge status={f.status} />
                    {f.author && followedAuthors.has(f.author.id) ? (
                      <span className="fy-why"><T en="From a writer you follow" zh="來自你追蹤的作者" /></span>
                    ) : f.category && follows.has(f.category.slug) ? (
                      <span className="fy-why"><T en="Because you follow this topic" zh="因為你追蹤了這個主題" /></span>
                    ) : null}
                  </div>
                  <h2><Link href={`/fun-facts/${f.id}`}>{f.title}</Link></h2>
                  <p className="fy-text">{stripMarkdown(f.body)}</p>
                  <div className="fact-foot">
                    <AuthorLine author={f.author} createdAt={f.createdAt} now={now} />
                    <span className="fact-stats">
                      <LikeButton id={f.id} liked={f.likedByMe} count={f.likeCount} loggedIn={!!user} action={toggleLike} />
                      <Link className="reply-count" href={`/fun-facts/${f.id}`}>💬 {f.replyCount}</Link>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
