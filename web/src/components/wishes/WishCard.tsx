import Link from "next/link";
import T from "@/components/T";
import Markdown from "@/components/Markdown";
import { Avatar } from "@/components/ProfileCard";
import { CategoryChip } from "@/components/forum/FactCard";
import WishVote from "./WishVote";
import { claimWish, deleteWish, unclaimWish } from "@/app/wishes/actions";
import { publicImageUrl } from "@/lib/media";
import { timeAgo } from "@/lib/time";
import type { Wish } from "@/lib/wishes";

/** 一個願望：左邊投票、右邊問題，下方是狀態與可以做的動作 */
export default function WishCard({ wish: w, me, canClaim, isReviewer, now, rank }: {
  wish: Wish; me: string | null; canClaim: boolean; isReviewer: boolean; now: number; rank?: number;
}) {
  const claimedByMe = w.status === "claimed" && w.claimer?.id === me;
  const canDelete = (w.asker?.id === me && w.status === "open") || isReviewer;

  return (
    <article className={`tile wish-card ${w.status}`}>
      <WishVote id={w.id} votes={w.votes} voted={w.votedByMe} loggedIn={!!me} />
      <div className="wish-body">
        <div className="wish-top">
          {rank !== undefined && rank < 3 && <span className="wish-rank">#{rank + 1}</span>}
          {/* 狀態：開放／撰寫中／已解答（顏色只用在狀態上） */}
          {w.status === "open" && <span className="badge wish-open"><T en="Open" zh="等待解答" /></span>}
          {w.status === "claimed" && <span className="badge wish-claimed"><T en={`Being written by ${w.claimer?.name ?? "an author"}`} zh={`${w.claimer?.name ?? "主筆"} 撰寫中`} /></span>}
          {w.status === "answered" && <span className="badge verified"><T en="Answered" zh="已解答" /></span>}
          <CategoryChip category={w.category} />
        </div>
        <h3 className="wish-q">{w.question}</h3>
        {w.details && <div className="wish-details"><Markdown compact>{w.details}</Markdown></div>}

        {w.status === "answered" && w.article && (
          <Link href={`/articles/${w.article.id}`} className="wish-answer">
            <span aria-hidden="true">📝</span> <span><T en="Read the answer:" zh="閱讀解答：" /> <b>{w.article.title}</b></span> <span aria-hidden="true">→</span>
          </Link>
        )}

        <div className="wish-foot">
          <span className="author-line">
            <Avatar name={w.asker?.name ?? null} url={publicImageUrl(w.asker?.avatarPath)} size={24} />
            <span className="muted">
              <T en="Asked by" zh="提問：" /> {w.asker ? <Link href={`/people/${w.asker.id}`} className="author-name">{w.asker.name || <T en="a member" zh="一位成員" />}</Link> : <T en="a former member" zh="已離開的成員" />}
              {" · "}<time dateTime={w.createdAt}><T en={timeAgo(w.createdAt, now, "en")} zh={timeAgo(w.createdAt, now, "zh-Hant-TW")} /></time>
            </span>
          </span>
          <span className="wish-actions">
            {/* 主筆：認領這個題目 */}
            {w.status === "open" && canClaim && (
              <form action={claimWish.bind(null, w.id)}>
                <button className="pill dark compact-pill" type="submit"><T en="✍️ I’ll write this" zh="✍️ 我來寫" /></button>
              </form>
            )}
            {claimedByMe && (
              <>
                <Link className="pill dark compact-pill" href={`/write?type=article&wish=${w.id}`}><T en="Write it now →" zh="現在開始寫 →" /></Link>
                <form action={unclaimWish.bind(null, w.id)}>
                  <button className="pill quiet compact-pill" type="submit"><T en="Release" zh="放棄認領" /></button>
                </form>
              </>
            )}
            {w.status === "claimed" && !claimedByMe && isReviewer && (
              <form action={unclaimWish.bind(null, w.id)}>
                <button className="pill quiet compact-pill" type="submit"><T en="Reopen" zh="重新開放" /></button>
              </form>
            )}
            {canDelete && (
              <form action={deleteWish.bind(null, w.id)}>
                <button className="pill quiet compact-pill danger" type="submit"><T en="Delete" zh="刪除" /></button>
              </form>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
