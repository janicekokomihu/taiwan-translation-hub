import Link from "next/link";
import T from "@/components/T";
import LaneBar from "./LaneBar";
import ProjectSections from "./ProjectSections";

// 行程：三個登機門，依序認識這個網站
const gates = [
  {
    gate: "A", icon: "🗺", href: "/explore",
    title: ["Explore by place", "從地圖出發"], go: ["Open the map", "打開地圖"],
    text: [
      "Start with the map. Tap any county or city to see what it’s known for and what people have shared about it.",
      "從地圖開始。點任何一個縣市，看看它的特色，以及大家分享了什麼。",
    ],
  },
  {
    gate: "B", icon: "🤯", href: "/fun-facts",
    title: ["Fun facts", "Fun Fact 趣聞"], go: ["Browse fun facts", "看看趣聞"],
    text: [
      "Quick, curious things people have heard about Taiwan. They’re labeled “unverified” until someone finds a source.",
      "大家聽說過的臺灣小事，輕鬆又有趣。在有人找到出處之前，都會標示「未查證」。",
    ],
  },
  {
    gate: "C", icon: "📝", href: "/articles",
    title: ["Articles", "專題文章"], go: ["Read articles", "閱讀專題"],
    text: [
      "Deeper reads: signed essays with a clear stance and a list of sources, so you can check every claim.",
      "深度閱讀：有署名、立場清楚、附上出處的文章，每個說法都查得到。",
    ],
  },
] as const;

// 旅遊小提示：像入境時拿到的那張說明卡
const tips = [
  { icon: "🔓", text: ["No account needed to read. Log in only when you want to write or comment.", "閱讀不需要帳號；想寫東西或留言時再登入就好。"] },
  { icon: "🌐", text: ["Switch between English and 中文 anytime with the 🌐 button at the top.", "隨時用上方的 🌐 按鈕切換 English／中文。"] },
  { icon: "🏷", text: ["“Unverified” means no source yet, not “wrong”. Help verify it if you know one.", "「未查證」代表還沒有出處，不代表是錯的；知道出處的話歡迎補上。"] },
  { icon: "✦", text: ["Found something you like? Follow the writer or topic, and it’ll show up in your feed.", "看到喜歡的內容？追蹤作者或主題，之後就會出現在你的動態裡。"] },
] as const;

/** 訪客通道的首頁：登機證＋行程＋旅遊小提示，再接計畫介紹 */
export default function VisitorHome() {
  return (
    <>
      <LaneBar lane="visitor" />

      {/* 登機證 */}
      <section className="bento visitor-hero" aria-labelledby="visitor-title">
        <div className="tile raised visitor-intro">
          <span className="sign-tag"><span aria-hidden="true">🧳</span> <T en="Welcome, traveler" zh="歡迎，旅人" /></span>
          <h1 id="visitor-title" className="display-xl">
            <T en="Your trip into Taiwan starts here." zh="你的臺灣之旅，從這裡開始。" />
          </h1>
          <p className="lead">
            <T
              en="An open encyclopedia of Taiwan Studies, written by everyone. Not only what Taiwan is, but what it means."
              zh="一部由所有人共同編寫的臺灣學百科。不只記錄臺灣是什麼，更詮釋臺灣意味著什麼。"
            />
          </p>
          <div className="actions">
            <Link className="pill dark" href="/explore"><T en="Start at Gate A" zh="從 A 登機門出發" /></Link>
            <Link className="pill line" href="/about"><T en="What is this place?" zh="這裡是什麼地方？" /></Link>
          </div>
        </div>

        <div className="boarding-pass" aria-label="Boarding pass">
          <div className="bp-head">
            <span><T en="Boarding pass" zh="登機證" /></span>
            <span aria-hidden="true">✈</span>
          </div>
          <dl className="bp-fields">
            <div><dt><T en="Passenger" zh="旅客" /></dt><dd><T en="Guest" zh="貴賓" /></dd></div>
            <div><dt><T en="Class" zh="艙等" /></dt><dd><T en="Curious" zh="好奇艙" /></dd></div>
            <div className="bp-route">
              <dt><T en="From" zh="出發" /></dt><dd><T en="Anywhere" zh="任何地方" /></dd>
            </div>
            <div className="bp-route">
              <dt><T en="To" zh="抵達" /></dt><dd><T en="Taiwan, explained" zh="讀懂臺灣" /></dd>
            </div>
            <div><dt><T en="Gates" zh="登機門" /></dt><dd>A · B · C</dd></div>
            <div><dt><T en="Boarding" zh="登機" /></dt><dd><T en="Now" zh="現在" /></dd></div>
          </dl>
          <div className="bp-tear" aria-hidden="true" />
          <div className="bp-barcode" aria-hidden="true" />
        </div>
      </section>

      {/* 行程：三個登機門 */}
      <section className="band" aria-labelledby="itinerary-title">
        <div className="band-head">
          <h2 id="itinerary-title"><T en="Your itinerary" zh="你的行程" /></h2>
          <span className="muted"><T en="Three gates, in order" zh="三個登機門，依序前往" /></span>
        </div>
        <ol className="gates">
          {gates.map((g, i) => (
            <li key={g.gate}>
              <Link href={g.href} className="tile gate">
                <span className="gate-top">
                  <span className="gate-no"><T en="Gate" zh="登機門" /> {g.gate}</span>
                  <span className="gate-icon" aria-hidden="true">{g.icon}</span>
                </span>
                <span className="gate-step muted"><T en={`Stop ${i + 1} of 3`} zh={`第 ${i + 1} 站，共 3 站`} /></span>
                <h3><T en={g.title[0]} zh={g.title[1]} /></h3>
                <p className="muted"><T en={g.text[0]} zh={g.text[1]} /></p>
                <span className="go"><T en={g.go[0]} zh={g.go[1]} /> <span aria-hidden="true">→</span></span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 旅遊小提示 */}
      <section className="band" aria-labelledby="tips-title">
        <div className="tile tips">
          <h2 id="tips-title"><T en="Travel tips" zh="旅遊小提示" /></h2>
          <ul>
            {tips.map((t) => (
              <li key={t.icon}><span className="tip-icon" aria-hidden="true">{t.icon}</span><T en={t.text[0]} zh={t.text[1]} /></li>
            ))}
          </ul>
          <Link className="pill dark" href="/travel" style={{ justifySelf: "start" }}>
            <span aria-hidden="true">🧳</span> <T en="Open the travel kit: transport, apps & emergency numbers" zh="打開旅行工具箱：交通、App 與緊急電話" />
          </Link>
        </div>
      </section>

      <ProjectSections show={["bio", "faq", "newsletter", "closing"]} />
    </>
  );
}
