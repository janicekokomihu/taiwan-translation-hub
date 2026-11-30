import Link from "next/link";
import T from "@/components/T";
import { stripMarkdown } from "@/lib/markdown-text";
import { Avatar } from "@/components/ProfileCard";
import LikeButton from "@/components/forum/LikeButton";
import { CategoryChip } from "@/components/forum/FactCard";
import ImageCarousel from "./ImageCarousel";
import { toggleArticleLike } from "@/app/articles/actions";
import { POST_BUCKET, publicImageUrl } from "@/lib/media";
import { ROLE_LABELS, ROLES, type Role } from "@/lib/roles";
import { timeAgo } from "@/lib/time";
import type { Article } from "@/lib/articles";

/** 動態牆上的一篇文章：長得像社群貼文 —— 作者列、圖片輪播、互動列、標題與立場 */
export default function ArticlePost({ article, now, loggedIn }: { article: Article; now: number; loggedIn: boolean }) {
  const a = article;
  const role = ROLES.includes(a.author?.role as Role) ? ROLE_LABELS[a.author!.role as Role] : null;
  const images = a.images.map((img) => ({ url: publicImageUrl(img.path, POST_BUCKET)!, alt: img.alt }));

  return (
    <article className="tile post">
      <header className="post-head">
        <Avatar name={a.author?.name ?? null} url={publicImageUrl(a.author?.avatarPath)} size={40} />
        <div className="post-who">
          {a.author ? (
            <Link href={`/people/${a.author.id}`} className="author-name">{a.author.name || <T en="Unnamed member" zh="未命名成員" />}</Link>
          ) : (
            <span className="muted"><T en="Former member" zh="已離開的成員" /></span>
          )}
          <span className="post-sub">
            {role && <T en={role[0]} zh={role[1]} />}
            <span aria-hidden="true"> · </span>
            <time dateTime={a.createdAt}><T en={timeAgo(a.createdAt, now, "en")} zh={timeAgo(a.createdAt, now, "zh-Hant-TW")} /></time>
          </span>
        </div>
        <CategoryChip category={a.category} />
      </header>

      {images.length > 0 && <ImageCarousel images={images} sizes="(max-width: 820px) 100vw, 640px" />}

      <div className="post-body">
        <div className="post-actions">
          <LikeButton id={a.id} liked={a.likedByMe} count={a.likeCount} loggedIn={loggedIn} action={toggleArticleLike} />
          <Link className="reply-count" href={`/articles/${a.id}#comments`}>💬 {a.commentCount}</Link>
          <span className="source-count">
            <T en={`${a.sources.length} source${a.sources.length === 1 ? "" : "s"}`} zh={`${a.sources.length} 個出處`} />
          </span>
        </div>
        <h3><Link href={`/articles/${a.id}`}>{a.title}</Link></h3>
        <p className="stance"><span className="label"><T en="Stance" zh="立場" /></span>{a.stance}</p>
        <p className="post-excerpt">{stripMarkdown(a.body)}</p>
        {a.tags.length > 0 && (
          <ul className="tag-list" aria-label="Tags">
            {a.tags.map((t) => <li key={t}><span>#{t}</span></li>)}
          </ul>
        )}
        <Link className="text-link" href={`/articles/${a.id}`}><T en="Read the full article →" zh="閱讀全文 →" /></Link>
      </div>
    </article>
  );
}
