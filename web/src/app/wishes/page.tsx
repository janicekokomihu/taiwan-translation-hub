import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import ArticlesTabs from "@/components/articles/ArticlesTabs";
import WishForm from "@/components/wishes/WishForm";
import WishCard from "@/components/wishes/WishCard";
import { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/forum";
import { listWishes, type WishSort } from "@/lib/wishes";
import { can } from "@/lib/roles";
import { requestTime } from "@/lib/time";

export const metadata: Metadata = { title: "I’d like to know · 我想知道" };

const SORTS: { key: WishSort; en: string; zh: string }[] = [
  { key: "hot", en: "🔥 Hot", zh: "🔥 熱門" },
  { key: "top", en: "▲ Most wanted", zh: "▲ 最多人想知道" },
  { key: "new", en: "🆕 New", zh: "🆕 最新" },
];

export default function WishesPage(props: PageProps<"/wishes">) {
  return (
    <main className="wrap wishes">
      <ArticlesTabs current="wishes" />
      <header className="wishes-head">
        <span className="label"><T en="Wishlist" zh="許願區" /></span>
        <h1 className="display-l"><T en="I’d like to know…" zh="我想知道……" /></h1>
        <p className="lead">
          <T
            en="Ask what you’re curious about Taiwan. Vote for questions you want answered, and lead authors who know the topic can claim one and write the article."
            zh="說出你對臺灣好奇的事。為想知道答案的問題投票；熟悉這個主題的主筆可以認領，寫成專題文章。"
          />
        </p>
      </header>
      <Suspense fallback={<p className="muted"><T en="Loading wishes…" zh="正在載入願望…" /></p>}>
        <Wishlist searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Wishlist({ searchParams }: { searchParams: PageProps<"/wishes">["searchParams"] }) {
  const sp = await searchParams;
  const sort: WishSort = sp.sort === "top" || sp.sort === "new" ? sp.sort : "hot";
  const user = await getCurrentUser();
  const now = requestTime();
  const [cats, wishes] = await Promise.all([getCategories(), listWishes({ sort, userId: user?.id ?? null, now })]);
  if (!cats.ok || !wishes.ok) return <NeedsMigration />;

  const canClaim = !!user && can(user.role, "writeArticle");
  const isReviewer = !!user && can(user.role, "review");

  return (
    <div className="wishes-layout">
      <div className="wishes-main">
        {user ? (
          <WishForm categories={cats.data} />
        ) : (
          <div className="tile wish-form">
            <p className="wish-form-label"><T en="I’d like to know…" zh="我想知道……" /></p>
            <Link className="pill dark" href="/login"><T en="Log in to ask or vote" zh="登入後許願或投票" /></Link>
          </div>
        )}

        {/* 排序分頁 */}
        <nav className="sort-tabs" aria-label="Sort">
          {SORTS.map((s) => (
            <Link key={s.key} href={s.key === "hot" ? "/wishes" : `/wishes?sort=${s.key}`} aria-current={sort === s.key ? "page" : undefined}>
              <T en={s.en} zh={s.zh} />
            </Link>
          ))}
        </nav>

        {wishes.data.length === 0 ? (
          <div className="empty">
            <p><b><T en="No wishes yet." zh="還沒有任何願望。" /></b></p>
            <p className="muted"><T en="What have you always wondered about Taiwan? Ask the first question." zh="你一直對臺灣好奇什麼？來提出第一個問題吧。" /></p>
          </div>
        ) : (
          <div className="wish-list">
            {wishes.data.map((w, i) => (
              <WishCard key={w.id} wish={w} me={user?.id ?? null} canClaim={canClaim} isReviewer={isReviewer} now={now} rank={sort === "new" ? undefined : i} />
            ))}
          </div>
        )}
      </div>

      {/* 側欄：怎麼運作 */}
      <aside className="tile wishes-side">
        <span className="label"><T en="How it works" zh="怎麼運作" /></span>
        <ol className="how-steps">
          <li><b><T en="Ask" zh="許願" /></b> <T en="Anyone logged in can ask a question." zh="登入的人都能提問。" /></li>
          <li><b><T en="Vote" zh="投票" /></b> <T en="Tap “Me too” on questions you want answered." zh="對想知道答案的問題按「我也想知道」。" /></li>
          <li><b><T en="Claim" zh="認領" /></b> <T en="A lead author who knows the topic taps “I’ll write this”." zh="熟悉主題的主筆按「我來寫」。" /></li>
          <li><b><T en="Answer" zh="解答" /></b> <T en="The published article is linked back here." zh="文章發表後會連回這裡。" /></li>
        </ol>
        <p className="fine">
          <T en="“Hot” ranks by votes, but newer questions get a boost so they have a chance to rise." zh="「熱門」依票數排序，但較新的問題會加權，讓它們也有機會往上排。" />
        </p>
      </aside>
    </div>
  );
}
