import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import T from "@/components/T";
import Markdown from "@/components/Markdown";
import LikeButton from "@/components/forum/LikeButton";
import ReplyForm from "@/components/forum/ReplyForm";
import DeleteButton from "@/components/forum/DeleteButton";
import { addReply, deleteFact, toggleLike } from "../actions";
import FollowButton from "@/components/FollowButton";
import { getFollowedAuthors } from "@/lib/follows";
import { toggleAuthorFollow } from "@/app/follow-actions";
import { AuthorLine, CategoryChip, NeedsMigration, StatusBadge } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getFact } from "@/lib/forum";
import { requestTime } from "@/lib/time";
import { can } from "@/lib/roles";
import { POST_BUCKET, publicImageUrl } from "@/lib/media";
import PromoteForm from "./PromoteForm";

export const metadata: Metadata = { title: "Fun fact · 趣聞" };

export default function FactPage(props: PageProps<"/fun-facts/[id]">) {
  return (
    <main className="wrap fact-page">
      <Link className="text-link back-link" href="/fun-facts"><T en="← All fun facts" zh="← 所有 Fun Fact" /></Link>
      <Suspense fallback={<p className="muted"><T en="Loading…" zh="載入中…" /></p>}>
        <FactDetail params={props.params} />
      </Suspense>
    </main>
  );
}

async function FactDetail({ params }: { params: PageProps<"/fun-facts/[id]">["params"] }) {
  const { id } = await params;
  const factId = Number(id);
  if (!Number.isSafeInteger(factId) || factId < 1) notFound();

  const user = await getCurrentUser();
  const result = await getFact(factId, user?.id ?? null);
  if (!result.ok) return <NeedsMigration />;
  if (!result.data) notFound();

  const { fact, replies } = result.data;
  const now = requestTime();
  const img = publicImageUrl(fact.imagePath, POST_BUCKET);
  const isAuthor = !!user && fact.author?.id === user.id;
  const isReviewer = !!user && can(user.role, "review");
  const followsAuthor = !!fact.author && (await getFollowedAuthors(user?.id ?? null)).has(fact.author.id);

  return (
    <div className="fact-layout">
      <article className="tile fact-main">
        {img && (
          <figure className="fact-hero-img">
            <Image src={img} alt={fact.imageAlt ?? ""} fill priority sizes="(max-width: 1000px) 100vw, 760px" />
          </figure>
        )}
        <div className="fact-main-body">
          <div className="fact-top">
            <CategoryChip category={fact.category} />
            <StatusBadge status={fact.status} />
          </div>
          <h1 className="display-l">{fact.title}</h1>
          <div className="author-row">
            <AuthorLine author={fact.author} createdAt={fact.createdAt} now={now} />
            {fact.author && !isAuthor && (
              <FollowButton id={fact.author.id} following={followsAuthor} loggedIn={!!user} action={toggleAuthorFollow} compact />
            )}
          </div>
          <div className="fact-full"><Markdown>{fact.body}</Markdown></div>
          {fact.tags.length > 0 && (
            <ul className="tag-list" aria-label="Tags">
              {fact.tags.map((t) => <li key={t}><Link href={`/fun-facts?tag=${encodeURIComponent(t)}`}>#{t}</Link></li>)}
            </ul>
          )}
          {fact.sourceUrl && (
            <p className="status ok">
              <T en="Source: " zh="出處：" />
              <a href={fact.sourceUrl} rel="nofollow ugc noopener noreferrer" target="_blank">{fact.sourceUrl}</a>
            </p>
          )}
          <div className="fact-actions">
            <LikeButton id={fact.id} liked={fact.likedByMe} count={fact.likeCount} loggedIn={!!user} action={toggleLike} />
            {(isAuthor || isReviewer) && <DeleteButton action={deleteFact.bind(null, fact.id)} />}
          </div>
        </div>
      </article>

      <aside className="fact-side">
        {fact.status === "unverified" && (
          <div className="tile">
            <span className="label"><T en="Help verify" zh="幫忙查證" /></span>
            <p className="muted" style={{ margin: "8px 0 0" }}>
              <T
                en="Know a reliable source? Share it in a reply. A reviewer can then mark this fact verified and promote it to a knowledge card."
                zh="知道可靠的出處嗎？在回覆裡分享。審閱者就能把它標記為已查證，並升級為知識卡。"
              />
            </p>
            {isReviewer && <PromoteForm factId={fact.id} />}
          </div>
        )}

        <section className="tile replies" aria-labelledby="replies-title">
          <h2 id="replies-title"><T en={`Replies (${replies.length})`} zh={`回覆（${replies.length}）`} /></h2>
          {replies.length === 0 ? (
            <p className="muted"><T en="No replies yet. Start the conversation." zh="還沒有回覆，來開個頭吧。" /></p>
          ) : (
            <ol className="reply-list">
              {replies.map((r) => (
                <li key={r.id}>
                  <AuthorLine author={r.author} createdAt={r.createdAt} now={now} />
                  <Markdown compact>{r.body}</Markdown>
                </li>
              ))}
            </ol>
          )}
          {user ? (
            <ReplyForm action={addReply.bind(null, fact.id)} />
          ) : (
            <Link className="pill line" href="/login"><T en="Log in to reply" zh="登入後回覆" /></Link>
          )}
        </section>
      </aside>
    </div>
  );
}
