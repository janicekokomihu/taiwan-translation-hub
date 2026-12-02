import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import T from "@/components/T";
import { Avatar } from "@/components/ProfileCard";
import { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/forum";
import { ROLE_LABELS, can } from "@/lib/roles";
import { publicImageUrl } from "@/lib/media";
import ArticleComposer from "./ArticleComposer";
import NewFactForm from "./NewFactForm";
import PhotoComposer from "./PhotoComposer";
import { getWish } from "@/lib/wishes";
import { PLACE_BY_SLUG } from "@/content/places";
import { normalizeTags } from "@/lib/tags";

export const metadata: Metadata = { title: "Write · 撰寫" };

/** 「開始撰寫」：像社群 App 的「新貼文」畫面，上方切換要發「文章」還是「Fun Fact」 */
export default function WritePage(props: PageProps<"/write">) {
  return (
    <main className="wrap write">
      <Suspense fallback={<p className="muted" style={{ padding: "48px 0" }}><T en="Opening the composer…" zh="正在打開編輯器…" /></p>}>
        <Studio searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Studio({ searchParams }: { searchParams: PageProps<"/write">["searchParams"] }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login"); // 要先登入才能發文

  const sp = await searchParams;
  const canArticle = can(user.role, "writeArticle");
  // 網址 ?type=fact 或 ?type=article 決定分頁；沒指定時，主筆以上預設文章，其他人預設 Fun Fact
  const type = sp.type === "fact" || sp.type === "article" || sp.type === "photo" ? sp.type : canArticle ? "article" : "fact";
  // ?place=hualien：從地圖或相簿過來時，預先選好拍攝地點
  const initialPlace = typeof sp.place === "string" && PLACE_BY_SLUG.has(sp.place) ? sp.place : "";

  // ?tag=臺南：從地圖頁過來時，預先填好標籤
  const initialTags = typeof sp.tag === "string" ? normalizeTags(sp.tag).map((t) => `#${t}`).join(" ") : "";

  // ?wish=12：從「我想知道」按「現在開始寫」進來 —— 只有還開放、或由自己認領的願望才帶入
  const wishId = typeof sp.wish === "string" && /^\d+$/.test(sp.wish) ? Number(sp.wish) : null;
  const w = wishId ? await getWish(wishId) : null;
  const wish = w && (w.status === "open" || (w.status === "claimed" && w.claimedBy === user.id)) ? { id: w.id, question: w.question } : null;

  const cats = await getCategories();
  const [roleEn, roleZh] = ROLE_LABELS[user.role];

  return (
    <div className="write-shell">
      {/* 頂部列：像 App 的「建立貼文」標題 */}
      <header className="write-head">
        <Link href="/" className="pill quiet"><span aria-hidden="true">✕</span><span className="sr-only"><T en="Close" zh="關閉" /></span></Link>
        <h1><T en="Create post" zh="建立貼文" /></h1>
        <span />
      </header>

      {/* 發文者 */}
      <div className="write-author">
        <Avatar name={user.displayName} url={publicImageUrl(user.avatarPath)} size={44} />
        <div>
          <b>{user.displayName || <T en="Unnamed member" zh="未命名成員" />}</b>
          <span className="post-sub"><T en={roleEn} zh={roleZh} /></span>
        </div>
      </div>

      {/* 貼文類型切換：用連結做，網址會跟著變，可以直接分享或加書籤 */}
      <nav className="type-switch" aria-label="Post type">
        <Link href="/write?type=article" aria-current={type === "article" ? "page" : undefined}>
          <span aria-hidden="true">📝</span> <T en="Article" zh="專題文章" />
        </Link>
        <Link href="/write?type=fact" aria-current={type === "fact" ? "page" : undefined}>
          <span aria-hidden="true">🤯</span> Fun Fact
        </Link>
        <Link href="/write?type=photo" aria-current={type === "photo" ? "page" : undefined}>
          <span aria-hidden="true">📷</span> <T en="Photo" zh="照片" />
        </Link>
      </nav>

      {!cats.ok ? (
        <NeedsMigration />
      ) : type === "photo" ? (
        <PhotoComposer userId={user.id} initialPlace={initialPlace} />
      ) : type === "fact" ? (
        <NewFactForm userId={user.id} categories={cats.data} initialTags={initialTags} />
      ) : canArticle ? (
        <ArticleComposer userId={user.id} categories={cats.data} wish={wish} />
      ) : (
        // 還不是主筆：說明原因，並提供其他參與方式
        <div className="tile locked">
          <span className="locked-icon" aria-hidden="true">🔒</span>
          <h2><T en="Articles are written by lead authors" zh="專題文章由主筆撰寫" /></h2>
          <p className="muted">
            <T
              en="Articles are signed essays with a clear stance and sources, so they’re published by lead authors. You can still share fun facts and comment on articles right now."
              zh="專題是有署名、有明確立場與出處的文章，因此由主筆發表。你現在就可以分享 Fun Fact、在文章下留言。"
            />
          </p>
          <div className="actions" style={{ justifyContent: "center" }}>
            <Link className="pill dark" href="/write?type=fact"><T en="Share a fun fact instead" zh="改分享 Fun Fact" /></Link>
            <Link className="pill line" href="/contribute/apply"><T en="Apply to become a lead author" zh="申請成為主筆" /></Link>
          </div>
        </div>
      )}
    </div>
  );
}
