import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
import { stripMarkdown } from "@/lib/markdown-text";
import { Avatar } from "@/components/ProfileCard";
import LikeButton from "./LikeButton";
import { toggleLike } from "@/app/fun-facts/actions";
import { POST_BUCKET, publicImageUrl } from "@/lib/media";
import { timeAgo } from "@/lib/time";
import type { Fact } from "@/lib/forum";

/** 狀態徽章：未查證（琥珀色）／已查證（綠色）—— 顏色只用在「狀態」上 */
export function StatusBadge({ status }: { status: Fact["status"] }) {
  return status === "promoted" ? (
    <span className="badge verified"><T en="Verified · card candidate" zh="已查證・可升級知識卡" /></span>
  ) : (
    <span className="badge"><T en="Unverified" zh="未查證" /></span>
  );
}

export function CategoryChip({ category }: { category: Fact["category"] }) {
  if (!category) return null;
  return (
    <Link className="cat-chip" href={`/fun-facts?category=${category.slug}`}>
      <span aria-hidden="true">{category.emoji}</span> <T en={category.en} zh={category.zh} />
    </Link>
  );
}

export function AuthorLine({ author, createdAt, now }: { author: Fact["author"]; createdAt: string; now: number }) {
  return (
    <span className="author-line">
      <Avatar name={author?.name ?? null} url={publicImageUrl(author?.avatarPath)} size={28} />
      {author ? (
        <Link href={`/people/${author.id}`} className="author-name">
          {author.name || <T en="Unnamed member" zh="未命名成員" />}
        </Link>
      ) : (
        <span className="muted"><T en="Former member" zh="已離開的成員" /></span>
      )}
      <span className="muted">·</span>
      <time dateTime={createdAt} className="muted">
        <T en={timeAgo(createdAt, now, "en")} zh={timeAgo(createdAt, now, "zh-Hant-TW")} ja={timeAgo(createdAt, now, "ja")} ko={timeAgo(createdAt, now, "ko")} fr={timeAgo(createdAt, now, "fr")} />
      </time>
    </span>
  );
}

/**
 * 論壇裡的一則貼文卡片。
 * 整張卡都能點（標題連結用 CSS 把可點範圍撐滿整張卡），但按讚、類別、標籤、作者仍是各自獨立的按鈕／連結。
 */
export default function FactCard({ fact, now, loggedIn, feature = false }: {
  fact: Fact; now: number; loggedIn: boolean; feature?: boolean;
}) {
  const img = publicImageUrl(fact.imagePath, POST_BUCKET);

  return (
    <article className={`tile fact-card${img ? " has-image" : ""}${feature ? " feature" : ""}`}>
      {img && (
        <div className="fact-image">
          <Image src={img} alt={fact.imageAlt ?? ""} fill sizes={feature ? "(max-width: 820px) 100vw, 760px" : "(max-width: 820px) 100vw, 380px"} />
        </div>
      )}
      <div className="fact-body">
        <div className="fact-top">
          <CategoryChip category={fact.category} />
          <StatusBadge status={fact.status} />
        </div>
        <h3>
          <Link href={`/fun-facts/${fact.id}`} className="stretched">{fact.title}</Link>
        </h3>
        <p className="fact-excerpt">{stripMarkdown(fact.body)}</p>
        {fact.tags.length > 0 && (
          <ul className="tag-list" aria-label="Tags">
            {fact.tags.map((t) => (
              <li key={t}><Link href={`/fun-facts?tag=${encodeURIComponent(t)}`}>#{t}</Link></li>
            ))}
          </ul>
        )}
        <div className="fact-foot">
          <AuthorLine author={fact.author} createdAt={fact.createdAt} now={now} />
          <span className="fact-stats">
            <LikeButton id={fact.id} liked={fact.likedByMe} count={fact.likeCount} loggedIn={loggedIn} action={toggleLike} />
            <span className="reply-count" title="Replies">💬 {fact.replyCount}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

/** 資料表還不存在（migration 還沒執行）時顯示的提示 */
export function NeedsMigration() {
  return (
    <div className="empty">
      <p><b><T en="The database isn’t fully set up yet." zh="資料庫還沒完全設定好。" /></b></p>
      <p className="muted">
        <T
          en="Run the migration files in web/supabase/migrations, in number order, in the Supabase SQL Editor, then refresh."
          zh="請到 Supabase 的 SQL Editor，依照編號順序執行 web/supabase/migrations 裡的所有檔案，再重新整理。"
        />
      </p>
    </div>
  );
}
