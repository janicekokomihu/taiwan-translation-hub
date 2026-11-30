import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import T from "@/components/T";
import Markdown from "@/components/Markdown";
import { Avatar } from "@/components/ProfileCard";
import ImageCarousel from "@/components/articles/ImageCarousel";
import LikeButton from "@/components/forum/LikeButton";
import ReplyForm from "@/components/forum/ReplyForm";
import DeleteButton from "@/components/forum/DeleteButton";
import { AuthorLine, CategoryChip, NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getArticle } from "@/lib/articles";
import { POST_BUCKET, publicImageUrl } from "@/lib/media";
import { ROLE_LABELS, ROLES, can, type Role } from "@/lib/roles";
import { requestTime, timeAgo } from "@/lib/time";
import { addComment, deleteArticle, toggleArticleLike } from "../actions";
import FollowButton from "@/components/FollowButton";
import { getFollowedAuthors } from "@/lib/follows";
import { toggleAuthorFollow } from "@/app/follow-actions";

export const metadata: Metadata = { title: "Article · 專題文章" };

export default function ArticlePage(props: PageProps<"/articles/[id]">) {
  return (
    <main className="wrap article-page">
      <Link className="text-link back-link" href="/articles"><T en="← All articles" zh="← 所有專題" /></Link>
      <Suspense fallback={<p className="muted"><T en="Loading…" zh="載入中…" /></p>}>
        <ArticleDetail params={props.params} />
      </Suspense>
    </main>
  );
}

async function ArticleDetail({ params }: { params: PageProps<"/articles/[id]">["params"] }) {
  const { id } = await params;
  const articleId = Number(id);
  if (!Number.isSafeInteger(articleId) || articleId < 1) notFound();

  const user = await getCurrentUser();
  const result = await getArticle(articleId, user?.id ?? null);
  if (!result.ok) return <NeedsMigration />;
  if (!result.data) notFound();

  const { article: a, comments } = result.data;
  const now = requestTime();
  const images = a.images.map((img) => ({ url: publicImageUrl(img.path, POST_BUCKET)!, alt: img.alt }));
  const role = ROLES.includes(a.author?.role as Role) ? ROLE_LABELS[a.author!.role as Role] : null;
  const canDelete = !!user && (a.author?.id === user.id || can(user.role, "review"));
  const followsAuthor = !!a.author && (await getFollowedAuthors(user?.id ?? null)).has(a.author.id);

  return (
    <article className="article-read">
      <header className="post-head big">
        <Avatar name={a.author?.name ?? null} url={publicImageUrl(a.author?.avatarPath)} size={52} />
        <div className="post-who">
          {a.author ? <Link href={`/people/${a.author.id}`} className="author-name">{a.author.name || <T en="Unnamed member" zh="未命名成員" />}</Link> : null}
          <span className="post-sub">
            {role && <T en={role[0]} zh={role[1]} />}<span aria-hidden="true"> · </span>
            <time dateTime={a.createdAt}><T en={timeAgo(a.createdAt, now, "en")} zh={timeAgo(a.createdAt, now, "zh-Hant-TW")} /></time>
          </span>
        </div>
        {a.author && a.author.id !== user?.id && (
          <FollowButton id={a.author.id} following={followsAuthor} loggedIn={!!user} action={toggleAuthorFollow} compact />
        )}
        <CategoryChip category={a.category} />
      </header>

      <h1 className="display-l article-title">{a.title}</h1>
      <p className="stance big"><span className="label"><T en="Author’s stance" zh="作者立場" /></span>{a.stance}</p>

      {images.length > 0 && <ImageCarousel images={images} priority sizes="(max-width: 820px) 100vw, 760px" />}

      <div className="article-text"><Markdown>{a.body}</Markdown></div>

      {a.tags.length > 0 && <ul className="tag-list">{a.tags.map((t) => <li key={t}><span>#{t}</span></li>)}</ul>}

      <section className="tile sources" aria-labelledby="sources-title">
        <h2 id="sources-title"><T en="Sources" zh="出處" /></h2>
        <ol>
          {a.sources.map((s) => (
            <li key={s}><a href={s} rel="nofollow ugc noopener noreferrer" target="_blank">{s.replace(/^https?:\/\//, "")}</a></li>
          ))}
        </ol>
      </section>

      <div className="fact-actions">
        <LikeButton id={a.id} liked={a.likedByMe} count={a.likeCount} loggedIn={!!user} action={toggleArticleLike} />
        {canDelete && <DeleteButton action={deleteArticle.bind(null, a.id)} />}
      </div>

      <section id="comments" className="tile replies" aria-labelledby="comments-title">
        <h2 id="comments-title"><T en={`Comments (${comments.length})`} zh={`留言（${comments.length}）`} /></h2>
        {comments.length === 0 ? (
          <p className="muted"><T en="No comments yet. Add a perspective, a source, or a question." zh="還沒有留言。補充觀點、出處或提問吧。" /></p>
        ) : (
          <ol className="reply-list">
            {comments.map((c) => (
              <li key={c.id}>
                <AuthorLine author={c.author} createdAt={c.createdAt} now={now} />
                <Markdown compact>{c.body}</Markdown>
              </li>
            ))}
          </ol>
        )}
        {user ? (
          <ReplyForm action={addComment.bind(null, a.id)} label={["Comment", "留言"]} />
        ) : (
          <Link className="pill line" href="/login"><T en="Log in to comment" zh="登入後留言" /></Link>
        )}
      </section>
    </article>
  );
}
