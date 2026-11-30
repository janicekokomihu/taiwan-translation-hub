import Link from "next/link";
import T from "@/components/T";
import { layers } from "@/content/layers";

/** 首頁：歡迎＋三層知識的入口 */
export default function Home() {
  return (
    <main>
      <div className="wrap hero">
        <div className="eyebrow"><T en="臺灣轉譯站" zh="TAIWAN TRANSLATION HUB" /></div>
        <h1><T en="Taiwan Translation Hub" zh="臺灣轉譯站" /></h1>
        <p className="lead">
          <T
            en={<>An online encyclopedia of Taiwan Studies, written by everyone.<br />Not only what Taiwan <strong>is</strong>, but what Taiwan <strong>means</strong>.</>}
            zh={<>一部由所有人共同編寫的臺灣學線上百科。<br />不只記錄臺灣<strong>是什麼</strong>，更詮釋臺灣<strong>意味著什麼</strong>。</>}
          />
        </p>
        <div className="cta">
          <Link className="btn primary" href="/articles"><T en="Start Reading" zh="開始閱讀" /></Link>
          <Link className="btn ghost" href="/contribute"><T en="Contribute" zh="參與共編" /></Link>
        </div>
      </div>

      <section>
        <div className="wrap">
          <h2><T en="Three Layers of Knowledge" zh="三層知識" /></h2>
          <p className="sub">
            <T
              en="Every piece of content belongs to one layer, so you always know whether you’re reading an interpretation, a fact, or hearsay."
              zh="每則內容都屬於其中一層，讓你隨時分得清：讀到的是詮釋、事實，還是聽說。"
            />
          </p>
          <div className="grid g3">
            {layers.map((l) => (
              // 整張卡片就是一個連結，點了進入該層的頁面
              <Link className={`card layer-card ${l.cls}`} href={l.href} key={l.href}>
                <small><T en={l.kind[0]} zh={l.kind[1]} /></small>
                <h3>
                  <T en={l.name[0]} zh={l.name[1]} />
                  {l.badge && <span className="badge"><T en={l.badge[0]} zh={l.badge[1]} /></span>}
                </h3>
                <p><T en={l.lead[0]} zh={l.lead[1]} /></p>
                <span className="go"><T en="Explore →" zh="進入 →" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="grid g3">
            <Link className="card layer-card plain" href="/about">
              <h3><T en="Why “translation”?" zh="為什麼需要「轉譯」？" /></h3>
              <p><T en="What this project is, how it differs from Wikipedia, and where it’s going." zh="這個計畫是什麼、跟維基百科有什麼不同、未來要往哪裡去。" /></p>
              <span className="go"><T en="About →" zh="關於 →" /></span>
            </Link>
            <Link className="card layer-card plain" href="/contribute">
              <h3><T en="Write with us" zh="一起來寫" /></h3>
              <p><T en="Editorial principles, the co-editing workflow, and community roles." zh="編輯原則、共編流程與社群角色。" /></p>
              <span className="go"><T en="Contribute →" zh="參與共編 →" /></span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
