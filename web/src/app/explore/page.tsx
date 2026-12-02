import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import TaiwanMap from "@/components/explore/TaiwanMap";
import { StatusBadge } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { listFacts } from "@/lib/forum";
import { listArticles } from "@/lib/articles";
import { getPlaceCounts } from "@/lib/places-data";
import {
  PLACES, PLACE_BY_SLUG, REGION_LABELS, REGION_ORDER, TYPE_LABELS, shortEn, wikiUrl, type Place,
} from "@/content/places";
import { HIGHLIGHTS, TYPE_INFO } from "@/content/place-notes";
import { SCOPED_PLACES } from "@/content/travel";

const ISSUES = "https://github.com/janicekokomihu/taiwan-translation-hub/issues/new";
const TYPE_ORDER = ["municipality", "county", "city"] as const;

export const metadata: Metadata = { title: "Explore the map · 地圖探索" };

export default function ExplorePage(props: PageProps<"/explore">) {
  return (
    <main className="wrap explore">
      <Suspense fallback={<p className="muted" style={{ padding: "48px 0" }}><T en="Loading the map…" zh="正在載入地圖…" /></p>}>
        <Explorer searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Explorer({ searchParams }: { searchParams: PageProps<"/explore">["searchParams"] }) {
  const sp = await searchParams;
  const place = typeof sp.place === "string" ? PLACE_BY_SLUG.get(sp.place) ?? null : null;
  const counts = await getPlaceCounts();

  return (
    <>
      {/* 最上方：五大區域與所屬縣市。顏色和地圖一致，同時當作地圖的圖例 */}
      <nav className="tile region-bar" aria-label="Regions and counties">
        <div className="region-bar-head">
          <span className="label"><T en="Regions & counties · 22 in total" zh="區域與縣市・共 22 個" /></span>
          {place && (
            <Link className="text-link" href="/explore" scroll={false}><T en="Clear selection" zh="取消選擇" /></Link>
          )}
        </div>
        <div className="region-cols">
          {REGION_ORDER.map((r) => (
            <div key={r} className={`region-col r-${r}`}>
              <h2 className="region-name">
                <span className="region-dot" aria-hidden="true" />
                <T en={REGION_LABELS[r][0]} zh={REGION_LABELS[r][1]} />
              </h2>
              <ul>
                {PLACES.filter((pl) => pl.region === r).map((pl) => (
                  <li key={pl.id}>
                    <Link href={`/explore?place=${pl.slug}`} scroll={false} aria-current={place?.id === pl.id ? "true" : undefined}>
                      <T en={shortEn(pl)} zh={pl.zh} />
                      {(counts.get(pl.id) ?? 0) > 0 && <span className="count">{counts.get(pl.id)}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

    <div className="explore-layout">
      <section className="tile map-tile" aria-labelledby="map-title">
        <div className="map-head">
          <div>
            <span className="label"><T en="Discover" zh="探索" /></span>
            <h1 id="map-title" className="fy-title"><T en="Explore Taiwan by place" zh="從地圖探索臺灣" /></h1>
          </div>
        </div>
        <TaiwanMap selectedId={place?.id ?? null} counts={counts} />
        <p className="fine map-credit">
          <T en="Boundaries: Ministry of the Interior open data, via taiwan-atlas." zh="界線資料：內政部開放資料（經 taiwan-atlas 整理）。" />
        </p>
      </section>

      <aside className="explore-side">
        {place ? (
          <PlacePanel place={place} count={counts.get(place.id) ?? 0} />
        ) : (
          <div className="tile place-panel">
            <span className="label"><T en="Pick a place" zh="選一個地方" /></span>
            <h2><T en="Where do you want to go?" zh="想去哪裡看看？" /></h2>
            <p className="muted"><T en="Tap a county or city on the map, or choose from the list above." zh="點地圖上的縣市，或從上方的清單挑選。" /></p>
            {/* 臺灣怎麼分區：三種行政區的意思 */}
            <div className="place-section">
              <span className="label"><T en="How Taiwan is divided · 22 in total" zh="臺灣怎麼分區・共 22 個" /></span>
              <dl className="type-list">
                {TYPE_ORDER.map((t) => (
                  <div key={t}>
                    <dt>
                      <b className="type-count">{TYPE_INFO[t].count}</b>
                      <T en={TYPE_INFO[t].plural[0]} zh={TYPE_INFO[t].plural[1]} />
                    </dt>
                    <dd><T en={TYPE_INFO[t].what[0]} zh={TYPE_INFO[t].what[1]} /></dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

      </aside>
    </div>
    </>
  );
}

/** 選到某個縣市時的說明面板 */
async function PlacePanel({ place, count }: { place: Place; count: number }) {
  const user = await getCurrentUser();
  const [facts, articles] = await Promise.all([
    listFacts({ anyTags: place.tags, userId: user?.id ?? null, limit: 6 }),
    listArticles({ anyTags: place.tags, userId: user?.id ?? null, limit: 4 }),
  ]);
  const [typeEn, typeZh] = TYPE_LABELS[place.type];
  const [regionEn, regionZh] = REGION_LABELS[place.region];
  const shareTag = place.tags[0]; // 例如「臺南」
  const highlights = HIGHLIGHTS[place.slug] ?? [];

  return (
    <div className="tile place-panel">
      <span className="label"><T en={regionEn} zh={regionZh} /></span>
      <h2 className="place-name">
        <T en={place.en} zh={place.zh} />
      </h2>
      <p className="place-alt muted">
        {/* 副標：中文模式顯示英文名，其他語言都附上中文原名 */}
        <span lang="zh-Hant-TW" data-t="en ja ko fr">{place.zh}</span>
        <span lang="en" data-t="zh-Hant-TW">{place.en}</span>
        <span aria-hidden="true"> · </span>
        <T en={typeEn} zh={typeZh} />
      </p>

      {/* 「直轄市是什麼？」—— <details> 是原生的展開／收合元件，不需要 JavaScript */}
      <details className="type-explain">
        <summary><T en="What is a {type}?" zh="什麼是「{type}」？" vars={{ type: [typeEn.toLowerCase(), typeZh] }} /></summary>
        <p><T en={TYPE_INFO[place.type].what[0]} zh={TYPE_INFO[place.type].what[1]} /></p>
      </details>

      {/* 重點特色：編輯摘要，標示出處、開放指正 */}
      {highlights.length > 0 && (
        <div className="place-section">
          <span className="label"><T en="Quick facts" zh="重點特色" /></span>
          <ul className="highlights">
            {highlights.map(([en, zh]) => <li key={en}><T en={en} zh={zh} /></li>)}
          </ul>
          <p className="fine">
            <T en="Editor’s summary · source: Wikipedia (links below). " zh="編輯摘要・出處：維基百科（見下方連結）。" />
            <a href={ISSUES} target="_blank" rel="noopener noreferrer"><T en="Spot an error?" zh="發現錯誤？" /></a>
          </p>
        </div>
      )}

      <div className="actions">
        <a className="pill line" href={wikiUrl("zh", place.wikiZh)} target="_blank" rel="noopener noreferrer">維基百科（中文）↗</a>
        <a className="pill line" href={wikiUrl("en", place.wikiEn)} target="_blank" rel="noopener noreferrer">Wikipedia (EN) ↗</a>
      </div>
      {SCOPED_PLACES.includes(place.slug) && (
        <Link className="text-link" href={`/travel?place=${place.slug}`}>🧳 <T en="Travel kit for this city →" zh="這個城市的旅行工具箱 →" /></Link>
      )}

      <div className="place-section">
        <span className="label"><T en="On this site · {n}" zh="站上內容 · {n}" vars={{ n: count }} /></span>
        {articles.ok && articles.data.length > 0 && (
          <ul className="place-posts">
            {articles.data.map((a) => (
              <li key={`a${a.id}`}>
                <span className="post-kind">📝</span>
                <Link href={`/articles/${a.id}`}>{a.title}</Link>
              </li>
            ))}
          </ul>
        )}
        {facts.ok && facts.data.length > 0 && (
          <ul className="place-posts">
            {facts.data.map((f) => (
              <li key={`f${f.id}`}>
                <span className="post-kind">🤯</span>
                <Link href={`/fun-facts/${f.id}`}>{f.title}</Link>
                <StatusBadge status={f.status} />
              </li>
            ))}
          </ul>
        )}
        {count === 0 && (
          <p className="muted">
            <T
              en="Nothing about {place} yet. Be the first to share something about this place."
              zh="還沒有關於{place}的內容，來當第一個分享的人吧。"
              vars={{ place: [place.en, place.zh] }}
            />
          </p>
        )}
      </div>

      <div className="actions">
        <Link className="pill dark" href={user ? `/write?type=fact&tag=${encodeURIComponent(shareTag)}` : "/login"}>
          <T en="Share a fun fact about {place}" zh="分享一則關於{place}的 Fun Fact" vars={{ place: [shortEn(place), place.zh] }} />
        </Link>
        {count > 0 && (
          <Link className="text-link" href={`/fun-facts?tag=${encodeURIComponent(shareTag)}`}><T en="See all →" zh="看全部 →" /></Link>
        )}
      </div>
      <p className="fine">
        <T
          en="Posts count here when tagged {tags}…"
          zh="貼文加上 {tags} 等標籤，就會出現在這裡。"
          vars={{ tags: place.tags.slice(0, 3).map((t) => "#" + t).join(" ") }}
        />
      </p>
    </div>
  );
}
