import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import T from "@/components/T";
import { GROUPS, KIND_LABELS, CHECKED_ON, SCOPED_PLACES, resourcesFor, type Resource } from "@/content/travel";
import { PLACE_BY_SLUG, shortEn } from "@/content/places";

export const metadata: Metadata = { title: "Travel kit · 旅行工具箱" };

const SUGGEST = "https://github.com/janicekokomihu/taiwan-translation-hub/issues/new";

export default function TravelPage(props: PageProps<"/travel">) {
  return (
    <main className="wrap travel">
      <header className="travel-head">
        <span className="sign-tag"><span aria-hidden="true">🧳</span> <T en="Travel kit" zh="旅行工具箱" /></span>
        <h1 className="display-l"><T en="Useful links for traveling in Taiwan" zh="在臺灣旅行的實用工具" /></h1>
        <p className="lead">
          <T
            en="Official websites, apps, and phone numbers that help you get around, stay safe, and plan your days."
            zh="幫你移動、保持安全、規劃行程的官方網站、App 與電話。"
          />
        </p>
      </header>
      <Suspense fallback={null}>
        <Kit searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Kit({ searchParams }: { searchParams: PageProps<"/travel">["searchParams"] }) {
  const sp = await searchParams;
  const scope = typeof sp.place === "string" && SCOPED_PLACES.includes(sp.place) ? sp.place : null;
  const place = scope ? PLACE_BY_SLUG.get(scope) : null;
  const items = resourcesFor(scope);

  return (
    <>
      {/* 依城市篩選：全臺通用的一定顯示，再加上該城市專屬的 */}
      <nav className="chip-row travel-filter" aria-label="Choose a city">
        <Link href="/travel" className="cat-chip" aria-current={!scope ? "page" : undefined}><T en="All of Taiwan" zh="全臺灣" /></Link>
        {SCOPED_PLACES.map((s) => {
          const p = PLACE_BY_SLUG.get(s)!;
          return (
            <Link key={s} href={`/travel?place=${s}`} className="cat-chip" aria-current={scope === s ? "page" : undefined}>
              <T en={shortEn(p)} zh={p.zh} />
            </Link>
          );
        })}
      </nav>
      {place && (
        <p className="filter-note">
          <T en="Showing nationwide resources plus ones for {place}." zh="顯示全臺通用，以及{place}專屬的資源。" vars={{ place: [shortEn(place), place.zh] }} />
        </p>
      )}

      {GROUPS.map((g) => {
        const list = items.filter((r) => r.group === g.key);
        if (list.length === 0) return null;
        return (
          <section key={g.key} className="travel-group" aria-labelledby={`g-${g.key}`}>
            <div className="band-head">
              <h2 id={`g-${g.key}`}><span aria-hidden="true">{g.icon}</span> <T en={g.title[0]} zh={g.title[1]} /></h2>
              <span className="muted"><T en={g.lead[0]} zh={g.lead[1]} /></span>
            </div>
            <ul className={`travel-grid${g.key === "help" ? " help" : ""}`}>
              {list.map((r) => <li key={r.id}><ResourceCard r={r} /></li>)}
            </ul>
          </section>
        );
      })}

      <footer className="travel-foot tile">
        <p>
          <T en="Links checked on {date}. Services change, so double-check before you rely on one." zh="連結檢查日期：{date}。服務內容可能變動，使用前請再確認。" vars={{ date: CHECKED_ON }} />
        </p>
        <a className="pill line" href={SUGGEST} target="_blank" rel="noopener noreferrer"><T en="Suggest a resource or report a broken link" zh="建議新資源或回報失效連結" /></a>
      </footer>
    </>
  );
}

/** 一張資源卡：電話用「撥號」連結（手機上點了可以直接打），網站與 App 開新分頁 */
function ResourceCard({ r }: { r: Resource }) {
  const scopePlace = r.scope !== "taiwan" ? PLACE_BY_SLUG.get(r.scope) : null;
  const href = r.phone ? `tel:${r.phone.replace(/-/g, "")}` : r.url!;
  const isTel = !!r.phone;
  return (
    <a className={`tile resource ${r.kind}`} href={href} {...(isTel ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
      <span className="resource-top">
        <span className="resource-kind"><T en={KIND_LABELS[r.kind][0]} zh={KIND_LABELS[r.kind][1]} /></span>
        {scopePlace && <span className="resource-scope">📍 <T en={shortEn(scopePlace)} zh={scopePlace.zh} /></span>}
      </span>
      {r.phone && <span className="resource-phone">{r.phone}</span>}
      <b className="resource-name"><T en={r.name[0]} zh={r.name[1]} /></b>
      <span className="muted resource-desc"><T en={r.desc[0]} zh={r.desc[1]} /></span>
      <span className="resource-go">
        {isTel ? <T en="Tap to call" zh="點一下撥打" /> : <>{new URL(r.url!).host.replace(/^www\./, "")} ↗</>}
      </span>
    </a>
  );
}
