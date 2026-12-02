import Link from "next/link";
import T from "@/components/T";
import LaneBar from "./LaneBar";
import ProjectSections from "./ProjectSections";
import { getCurrentUser } from "@/lib/auth";
import { listArticles } from "@/lib/articles";
import { listFacts } from "@/lib/forum";
import { getPlaceCounts } from "@/lib/places-data";
import { PLACES, shortEn } from "@/content/places";
import { requestTime } from "@/lib/time";

type Row = {
  key: string; at: string; flight: string; title: string; href: string;
  gate: [string, string] | null; status: "signed" | "verified" | "unverified";
};

/** 出發時刻表的時間欄（臺灣時間）：今天的貼文顯示「時:分」，其他天顯示「日/月」 */
function boardTime(iso: string, now: number) {
  const tz = { timeZone: "Asia/Taipei" } as const;
  const sameDay = new Date(iso).toLocaleDateString("en-CA", tz) === new Date(now).toLocaleDateString("en-CA", tz);
  return sameDay
    ? new Date(iso).toLocaleTimeString("en-GB", { ...tz, hour: "2-digit", minute: "2-digit" })
    : new Date(iso).toLocaleDateString("en-GB", { ...tz, day: "2-digit", month: "2-digit" });
}

const STATUS: Record<Row["status"], [string, string]> = {
  signed: ["SIGNED", "已署名"],
  verified: ["VERIFIED", "已查證"],
  unverified: ["UNVERIFIED", "未查證"],
};

/** 在地人通道的首頁：歡迎回家＋快速動作＋出發時刻表（最新貼文）＋等待故事的地方 */
export default async function LocalHome() {
  const user = await getCurrentUser();
  const [articles, facts, counts] = await Promise.all([
    listArticles({ userId: user?.id ?? null, limit: 6 }),
    listFacts({ userId: user?.id ?? null, limit: 10 }),
    getPlaceCounts(),
  ]);

  const rows: Row[] = [
    ...(articles.ok ? articles.data.map((a): Row => ({
      key: `a${a.id}`, at: a.createdAt, flight: `AR-${a.id}`, title: a.title, href: `/articles/${a.id}`,
      gate: a.category ? [a.category.en, a.category.zh] : null, status: "signed",
    })) : []),
    ...(facts.ok ? facts.data.map((f): Row => ({
      key: `f${f.id}`, at: f.createdAt, flight: `FF-${f.id}`, title: f.title, href: `/fun-facts/${f.id}`,
      gate: f.category ? [f.category.en, f.category.zh] : null, status: f.status === "promoted" ? "verified" : "unverified",
    })) : []),
  ].sort((x, y) => y.at.localeCompare(x.at)).slice(0, 10);

  const now = requestTime();
  const waiting = PLACES.filter((p) => (counts.get(p.id) ?? 0) === 0);
  const name = user?.displayName;

  return (
    <>
      <LaneBar lane="local" />

      {/* 歡迎回家 */}
      <section className="bento local-hero" aria-labelledby="local-title">
        <div className="tile raised local-welcome">
          <span className="sign-tag"><span aria-hidden="true">🏠</span> <T en="Arrivals · Residents" zh="入境 · 本國旅客" /></span>
          <h1 id="local-title" className="display-xl">
            {name ? <T en="Welcome home, {name}." zh="歡迎回家，{name}。" vars={{ name }} /> : <T en="Welcome home." zh="歡迎回家。" />}
          </h1>
          <p className="lead">
            <T en="Here’s what has departed since you were last here, and where stories are still waiting." zh="這是你不在時出發的新內容，還有正在等待故事的地方。" />
          </p>
        </div>
        <nav className="quick-actions" aria-label="Quick actions">
          <Link href="/write" className="tile quick primary-quick">
            <span aria-hidden="true">✍️</span><b><T en="Start writing" zh="開始撰寫" /></b><span className="muted"><T en="An article or a fun fact" zh="專題文章或 Fun Fact" /></span>
          </Link>
          <Link href="/explore" className="tile quick">
            <span aria-hidden="true">🗺</span><b><T en="Your hometown" zh="你的家鄉" /></b><span className="muted"><T en="Share what makes it special" zh="分享它的特別之處" /></span>
          </Link>
          <Link href="/following" className="tile quick">
            <span aria-hidden="true">✦</span><b><T en="Following" zh="追蹤中" /></b><span className="muted"><T en="Writers and topics you follow" zh="你追蹤的作者與主題" /></span>
          </Link>
        </nav>
      </section>

      {/* 出發時刻表：最新貼文 */}
      <section className="band" aria-labelledby="board-title">
        <div className="board">
          <div className="board-head">
            <h2 id="board-title"><span aria-hidden="true">✈</span> <T en="Departures" zh="出發" /></h2>
            <span className="board-sub"><T en="Newest posts" zh="最新貼文" /></span>
          </div>
          {rows.length === 0 ? (
            <p className="board-empty"><T en="No departures yet. Be the first to board." zh="目前還沒有班次，來當第一位登機的人。" /></p>
          ) : (
            <table className="board-table">
              <thead>
                <tr>
                  <th scope="col"><T en="Time" zh="時間" /></th>
                  <th scope="col"><T en="Flight" zh="班次" /></th>
                  <th scope="col"><T en="Destination" zh="目的地" /></th>
                  <th scope="col" className="hide-sm"><T en="Gate" zh="登機門" /></th>
                  <th scope="col"><T en="Status" zh="狀態" /></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.key} style={{ animationDelay: `${i * 60}ms` }}>
                    <td className="mono-cell">{boardTime(r.at, now)}</td>
                    <td className="mono-cell">{r.flight}</td>
                    <td className="dest"><Link href={r.href}>{r.title}</Link></td>
                    <td className="hide-sm">{r.gate ? <T en={r.gate[0]} zh={r.gate[1]} /> : "—"}</td>
                    <td><span className={`board-status ${r.status}`}><T en={STATUS[r.status][0]} zh={STATUS[r.status][1]} /></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* 等待故事的地方：還沒有任何貼文的縣市 */}
      {waiting.length > 0 && (
        <section className="band" aria-labelledby="waiting-title">
          <div className="tile waiting">
            <div>
              <h2 id="waiting-title"><T en="Places waiting for stories" zh="等待故事的地方" /></h2>
              <p className="muted">
                <T en="{n} of 22 places have no posts yet. Know one well? Share something about it." zh="22 個縣市中，還有 {n} 個沒有任何貼文。熟悉哪裡嗎？分享一點關於它的事吧。" vars={{ n: waiting.length }} />
              </p>
            </div>
            <ul className="waiting-chips">
              {waiting.map((p) => (
                <li key={p.id}><Link href={`/explore?place=${p.slug}`}><T en={shortEn(p)} zh={p.zh} /></Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ProjectSections show={["newsletter"]} />
    </>
  );
}
