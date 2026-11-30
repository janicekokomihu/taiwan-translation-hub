import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import FactCard, { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getCategories, getFollows, listFacts } from "@/lib/forum";
import FollowButton from "@/components/FollowButton";
import { toggleFollow } from "./actions";
import { requestTime } from "@/lib/time";
import { can } from "@/lib/roles";
import { layers } from "@/content/layers";

export const metadata: Metadata = { title: "Fun Facts · 趣聞論壇" };

const funLayer = layers[2];

export default function FunFactsPage(props: PageProps<"/fun-facts">) {
  return (
    <main>
      <PageIntro
        eyebrow={<T en="Curiosity layer · forum" zh="好奇層・論壇" />}
        title={<T en="Fun Facts" zh="Fun Fact 趣聞" />}
        lead={<T en={funLayer.lead[0]} zh={funLayer.lead[1]} />}
      >
        {/* 這一層的三條規則，做成一排小標籤 */}
        <ul className="rule-chips">
          {funLayer.points.map(([en, zh]) => (
            <li key={en}><T en={en} zh={zh} /></li>
          ))}
        </ul>
      </PageIntro>
      <Suspense fallback={<div className="wrap"><p className="muted"><T en="Loading posts…" zh="正在載入貼文…" /></p></div>}>
        <Forum searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

/** 需要讀網址參數與登入狀態的部分 */
async function Forum({ searchParams }: { searchParams: PageProps<"/fun-facts">["searchParams"] }) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const tag = typeof sp.tag === "string" ? sp.tag : undefined;

  const user = await getCurrentUser();
  const [cats, facts, topics] = await Promise.all([
    getCategories(),
    listFacts({ category, tag, userId: user?.id ?? null }),
    getFollows(user?.id ?? null),
  ]);
  const now = requestTime();

  if (!cats.ok || !facts.ok) {
    return <div className="wrap"><NeedsMigration /></div>;
  }

  return (
    <div className="wrap forum">
      <div className="forum-toolbar">
        {/* 類別篩選：一排可以左右滑的膠囊 */}
        <nav className="chip-row" aria-label="Categories">
          <Link href="/fun-facts" className="cat-chip" aria-current={!category && !tag ? "page" : undefined}>
            <T en="All" zh="全部" />
          </Link>
          {cats.data.map((c) => (
            <Link key={c.slug} href={`/fun-facts?category=${c.slug}`} className="cat-chip" aria-current={category === c.slug ? "page" : undefined}>
              <span aria-hidden="true">{c.emoji}</span> <T en={c.en} zh={c.zh} />
            </Link>
          ))}
        </nav>
        <div className="actions">
          <Link className="pill line" href="/for-you"><T en="For You ✦" zh="為你推薦 ✦" /></Link>
          {user && can(user.role, "manageCategories") && (
            <Link className="pill quiet" href="/fun-facts/categories"><T en="Manage categories" zh="管理類別" /></Link>
          )}
          <Link className="pill dark" href={user ? "/write?type=fact" : "/login"}>
            <T en="+ New fun fact" zh="+ 分享 Fun Fact" />
          </Link>
        </div>
      </div>

      {/* 選了某個類別時：可以直接追蹤這個主題 */}
      {category && cats.data.some((c) => c.slug === category) && (() => {
        const c = cats.data.find((x) => x.slug === category)!;
        return (
          <div className="topic-head">
            <span className="topic-name"><span aria-hidden="true">{c.emoji}</span> <T en={c.en} zh={c.zh} /></span>
            <FollowButton id={c.slug} following={topics.has(c.slug)} loggedIn={!!user} action={toggleFollow} kind="topic" />
          </div>
        );
      })()}

      {tag && (
        <p className="filter-note">
          <T en={<>Showing posts tagged <b>#{tag}</b>.</>} zh={<>正在顯示標籤 <b>#{tag}</b> 的貼文。</>} />{" "}
          <Link className="text-link" href="/fun-facts"><T en="Clear" zh="清除" /></Link>
        </p>
      )}

      {facts.data.length === 0 ? (
        <div className="empty">
          <p><b><T en="No fun facts here yet." zh="這裡還沒有 Fun Fact。" /></b></p>
          <p className="muted"><T en="Heard something surprising about Taiwan? Share it, with a photo if you have one." zh="聽說過什麼關於臺灣的驚人小事？分享出來吧，有照片更好。" /></p>
          <div className="cta">
            <Link className="pill dark" href={user ? "/write?type=fact" : "/login"}><T en="Share the first one" zh="分享第一則" /></Link>
          </div>
        </div>
      ) : (
        <div className="fact-grid">
          {facts.data.map((f) => (
            <FactCard key={f.id} fact={f} now={now} loggedIn={!!user} />
          ))}
        </div>
      )}
    </div>
  );
}
