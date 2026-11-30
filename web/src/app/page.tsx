import Link from "next/link";
import T from "@/components/T";
import { layers } from "@/content/layers";

// 跑馬燈文字：中英混搭、純裝飾（aria-hidden），不影響閱讀
const ticker =
  "臺灣學 ✦ TAIWAN STUDIES ✦ 轉譯 ✦ TRANSLATION ✦ 專題文章 ✦ KNOWLEDGE CARDS ✦ FUN FACT ✦ 共編 ✦ CO-EDIT ✦ 有據 ✦ CITE IT ✦ 容多聲 ✦ MANY VOICES ✦ 🧋 ✦ ";

/** 首頁：Bento grid —— 大小不一的磚塊拼在一起 */
export default function Home() {
  return (
    <main className="wrap bento">
      {/* ① 主視覺：最大的一塊 */}
      <div className="tile t-hero">
        <span className="sticker tr cyan">CC BY-SA ✦ open to all</span>
        <div><span className="eyebrow"><T en="臺灣轉譯站" zh="TAIWAN TRANSLATION HUB" /></span></div>
        <h1><T en="Taiwan Translation Hub" zh="臺灣轉譯站" /></h1>
        <p className="lead">
          <T
            en="An online encyclopedia of Taiwan Studies, written by everyone."
            zh="一部由所有人共同編寫的臺灣學線上百科。"
          />
        </p>
        <div className="cta">
          <Link className="btn primary" href="/articles"><T en="Start Reading" zh="開始閱讀" /></Link>
          <Link className="btn ghost" href="/fun-facts"><T en="Got a fun fact? 🤯" zh="有 Fun Fact？🤯" /></Link>
        </div>
      </div>

      {/* ② 一句話標語 */}
      <div className="tile t-quote fill blue">
        <span className="kicker"><T en="The big idea" zh="核心理念" /></span>
        <p className="display">
          <T
            en={<>Not just what Taiwan <em>is</em>, but what it <em>means</em>.</>}
            zh={<>不只記錄臺灣<em>是什麼</em>，更詮釋臺灣<em>意味著什麼</em>。</>}
          />
        </p>
      </div>

      {/* ③ 數字磚：都是網站設計裡真實存在的數字 */}
      <div className="tile t-stats">
        <span className="kicker"><T en="By the numbers" zh="用數字看" /></span>
        <div className="stats">
          <div className="stat"><b>3</b><span><T en="layers of knowledge" zh="層知識架構" /></span></div>
          <div className="stat"><b>9</b><span><T en="topic categories" zh="個內容分類" /></span></div>
          <div className="stat"><b>5</b><span><T en="community roles" zh="種社群角色" /></span></div>
        </div>
      </div>

      {/* ④ 跑馬燈：文字重複兩次，才能無縫循環 */}
      <div className="tile t-marquee marquee" aria-hidden="true">
        <div className="marquee-track">
          <span>{ticker.repeat(2)}</span>
          <span>{ticker.repeat(2)}</span>
        </div>
      </div>

      {/* ⑤ 三層知識：每層一塊彩色磚 */}
      {layers.map((l, i) => (
        <Link
          key={l.href}
          href={l.href}
          className={`tile t-layer fill ${l.fill}${i === layers.length - 1 ? " wide-on-tablet" : ""}`}
        >
          {l.badge && <span className="sticker tr"><T en={l.badge[0]} zh={l.badge[1]} /> ?!</span>}
          <span className="kicker"><T en={l.kind[0]} zh={l.kind[1]} /></span>
          <h3><T en={l.name[0]} zh={l.name[1]} /></h3>
          <p><T en={l.lead[0]} zh={l.lead[1]} /></p>
          <span className="go"><T en="Explore →" zh="進入 →" /></span>
          <span className="emoji" aria-hidden="true">{l.emoji}</span>
        </Link>
      ))}

      {/* ⑥ 關於、參與、登入 */}
      <Link href="/about" className="tile t-about fill yellow">
        <span className="kicker"><T en="About" zh="關於" /></span>
        <h3><T en="Why “translation”?" zh="為什麼需要「轉譯」？" /></h3>
        <p><T en="What this project is, how it differs from Wikipedia, and where it’s going." zh="這個計畫是什麼、跟維基百科有什麼不同、未來要往哪裡去。" /></p>
        <span className="go"><T en="Read more →" zh="看更多 →" /></span>
        <span className="emoji" aria-hidden="true">🔍</span>
      </Link>

      <Link href="/contribute" className="tile t-contrib fill purple">
        <span className="kicker"><T en="Contribute" zh="參與共編" /></span>
        <h3><T en="Write with us" zh="一起來寫" /></h3>
        <p><T en="Principles, workflow, and community roles." zh="編輯原則、共編流程與社群角色。" /></p>
        <span className="go"><T en="How it works →" zh="怎麼參與 →" /></span>
        <span className="emoji" aria-hidden="true">🤝</span>
      </Link>

      <Link href="/login" className="tile t-join inverse">
        <span className="sticker tl pink">no password!</span>
        <h3 style={{ marginTop: 36 }}><T en="Join the hub" zh="加入轉譯站" /></h3>
        <p><T en="Log in with just your email." zh="只要 Email 就能登入。" /></p>
        <span className="go"><T en="Log in →" zh="登入 →" /></span>
      </Link>
    </main>
  );
}
