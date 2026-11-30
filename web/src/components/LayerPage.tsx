import Link from "next/link";
import T from "./T";
import PageIntro from "./PageIntro";
import type { Layer } from "@/content/layers";

/** 三個知識層頁面（專題文章、知識卡、Fun Fact）共用的版型 */
export default function LayerPage({ layer }: { layer: Layer }) {
  const [nameEn, nameZh] = layer.name;

  return (
    <main>
      <PageIntro
        eyebrow={<T en={layer.kind[0]} zh={layer.kind[1]} />}
        title={<T en={nameEn} zh={nameZh} />}
        lead={<T en={layer.lead[0]} zh={layer.lead[1]} />}
        emoji={layer.emoji}
      >
        {layer.badge && (
          <span className="badge"><T en={layer.badge[0]} zh={layer.badge[1]} /></span>
        )}
      </PageIntro>

      <section>
        <div className="wrap">
          <h2><T en="How this layer works" zh="這一層的規則" /></h2>
          <p className="sub"><T en={layer.relation[0]} zh={layer.relation[1]} /></p>
          <div className="layers">
            <div className={`layer ${layer.cls}`}>
              <div className="tag"><T en={nameEn} zh={nameZh} /></div>
              <ul>
                {layer.points.map(([en, zh]) => (
                  <li key={en}><T en={en} zh={zh} /></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2><T en={`All ${nameEn}`} zh={`所有${nameZh}`} /></h2>
          <div className="empty">
            <p><T en="Nothing here yet. Be the first to write one!" zh="這裡還沒有內容，歡迎成為第一位作者！" /></p>
            <p className="muted">
              <T
                en="Soon you’ll be able to log in and write directly on this site. For now, start from the template on GitHub."
                zh="之後登入就能直接在網站上撰寫；目前請先從 GitHub 上的範本開始。"
              />
            </p>
            <div className="cta">
              {layer.template ? (
                <a className="btn primary" href={layer.template}><T en="Open the template" zh="開啟範本" /></a>
              ) : null}
              <Link className="btn ghost" href="/contribute"><T en="How to contribute" zh="如何參與共編" /></Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
