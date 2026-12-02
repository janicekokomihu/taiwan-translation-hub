import type { Metadata } from "next";
import Link from "next/link";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { ROLES, ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/roles";

export const metadata: Metadata = { title: "How to contribute · 如何參與" };

const REPO = "https://github.com/janicekokomihu/taiwan-translation-hub";

// 五種參與方式：全部在網站上完成，不需要 Git
const ways = [
  { icon: "👀", en: "Read and explore", zh: "閱讀與探索", enText: "Browse the map, album, articles, and fun facts. No account needed.", zhText: "逛地圖、相簿、專題與 Fun Fact，不需要帳號。", href: "/explore", enGo: "Open the map", zhGo: "打開地圖" },
  { icon: "✉️", en: "Log in with your email", zh: "用 Email 登入", enText: "No password and no Git. We email you a link; tap it and you’re in.", zhText: "不用密碼，也不用 Git。我們寄一個連結給你，點一下就登入。", href: "/login", enGo: "Log in", zhGo: "登入" },
  { icon: "💬", en: "Share and vote", zh: "分享與投票", enText: "Post a fun fact with a photo, reply to others, and vote for questions you want answered.", zhText: "發一則附照片的 Fun Fact、回覆別人，為想知道答案的問題投票。", href: "/write?type=fact", enGo: "Share a fun fact", zhGo: "分享 Fun Fact" },
  { icon: "🔎", en: "Help verify", zh: "幫忙查證", enText: "Know a reliable source? Add it in a reply. Reviewers can then turn the fact into a knowledge card.", zhText: "知道可靠的出處嗎？在回覆裡補上，審閱者就能把它升級為知識卡。", href: "/fun-facts", enGo: "Browse fun facts", zhGo: "看看趣聞" },
  { icon: "✍️", en: "Become a writer", zh: "成為主筆", enText: "Apply in two minutes. Once approved, you can publish signed articles right from the website.", zhText: "兩分鐘完成申請。核准後，就能直接在網站上發表署名專題。", href: "/contribute/apply", enGo: "Apply to write", zhGo: "申請成為主筆" },
];

const principles = [
  { en: "Interpret", zh: "可詮釋", enText: "Original perspectives are welcome, but interpretation must be clearly separated from fact.", zhText: "歡迎原創觀點與解讀，但詮釋與事實須清楚區分。" },
  { en: "Cite", zh: "須有據", enText: "Every factual claim must trace back to a verifiable source.", zhText: "每個事實性陳述都要能追到可查證的出處。" },
  { en: "Disclose", zh: "要透明", enText: "You may take a position, but say so, and list the main opposing views.", zhText: "可以有立場，但要說出來，並列出主要的不同看法。" },
  { en: "Many Voices", zh: "容多聲", enText: "Several articles with different views on one topic can coexist and respond to each other.", zhText: "同一主題可有多篇觀點不同的專題並存、彼此回應。" },
];

const steps: [string, string][] = [
  ["Proposal", "提案"], ["Draft", "草稿"], ["Community Review", "社群審閱"],
  ["Published", "刊出"], ["Ongoing Revision", "持續共修"], ["Featured", "精選"],
];

const infoCards = [
  {
    en: "Categories", zh: "內容分類",
    enText: "History & Memory · Ethnicity & Language · Religion & Folk Culture · Literature & Arts · Politics & International Affairs · Place & Space · Industry & Technology · Nature & Environment · Everyday Life",
    zhText: "歷史與記憶・族群與語言・宗教與民俗・文學與藝術・政治與國際・地方與空間・產業與科技・自然與環境・日常生活",
  },
  {
    en: "Multilingual Writing", zh: "多語書寫",
    enText: "Taiwanese Mandarin comes first, and we encourage versions in Taiwanese Hokkien, Hakka, Indigenous languages, and English.",
    zhText: "以臺灣華語為主，鼓勵臺灣台語、客語、原住民族語與英語版本。",
  },
];

export default function ContributePage() {
  return (
    <main>
      <PageIntro
        eyebrow={<T en="Contribute" zh="參與共編" />}
        title={<T en="How to contribute" zh="如何參與共編" />}
        lead={<T en="No Git, no coding. Everything happens right here on the website, from your first fun fact to your first signed article." zh="不需要 Git，也不用寫程式。從第一則 Fun Fact 到第一篇署名專題，全部都在這個網站上完成。" />}
      >
        <div className="cta">
          <Link className="btn primary" href="/contribute/apply"><T en="Apply to write" zh="申請成為主筆" /></Link>
          <Link className="btn ghost" href="/login"><T en="Log in with email" zh="用 Email 登入" /></Link>
        </div>
      </PageIntro>

      {/* 五種參與方式 */}
      <section id="ways">
        <div className="wrap">
          <h2><T en="Five ways to help" zh="五種參與方式" /></h2>
          <p className="sub"><T en="Start anywhere. Each step takes a few minutes." zh="從哪一步開始都可以，每一步都只要幾分鐘。" /></p>
          <ol className="ways">
            {ways.map((w, i) => (
              <li key={w.en} className={`card way${i === ways.length - 1 ? " way-writer" : ""}`}>
                <span className="way-num" aria-hidden="true">{i + 1}</span>
                <span className="way-icon" aria-hidden="true">{w.icon}</span>
                <h3><T en={w.en} zh={w.zh} /></h3>
                <p><T en={w.enText} zh={w.zhText} /></p>
                <Link className="text-link" href={w.href}><T en={w.enGo} zh={w.zhGo} /> →</Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 成為主筆 */}
      <section id="writer">
        <div className="wrap writer-band">
          <div>
            <span className="label"><T en="The article section" zh="專題文章區" /></span>
            <h2><T en="Become a lead author" zh="成為主筆" /></h2>
            <p className="sub"><T en="Lead authors write signed articles: a clear stance, sources for every fact, and room for other views. You don’t need a degree. We look for curiosity and care." zh="主筆撰寫署名專題：立場清楚、每個事實都有出處，也為不同觀點留下空間。不需要學歷，我們看重的是好奇心與用心。" /></p>
          </div>
          <ol className="writer-steps">
            <li><b>1</b><span><T en="Log in with your email" zh="用 Email 登入" /></span></li>
            <li><b>2</b><span><T en="Fill in the short application" zh="填寫簡短的申請表" /></span></li>
            <li><b>3</b><span><T en="An advisor reviews it" zh="領域顧問審核" /></span></li>
            <li><b>4</b><span><T en="Tap “Start writing” and publish" zh="按「開始撰寫」發表" /></span></li>
          </ol>
          <div><Link className="pill dark" href="/contribute/apply"><T en="Apply to write" zh="申請成為主筆" /> →</Link></div>
        </div>
      </section>

      <section id="principles">
        <div className="wrap">
          <h2><T en="Editorial Principles" zh="編輯原則" /></h2>
          <p className="sub"><T en="Extended from Wikipedia’s three core content policies and redesigned for interpretation." zh="延伸自維基百科的三大方針，為「詮釋」重新設計。" /></p>
          <div className="grid g4">
            {principles.map((p) => (
              <div className="card principle" key={p.en}>
                <div className="num"><T en={p.en} zh={p.zh} /></div>
                <p><T en={p.enText} zh={p.zhText} /></p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how">
        <div className="wrap">
          <h2><T en="How Co-Editing Works" zh="如何共編" /></h2>
          <p className="sub">
            <T
              en="Anyone can directly fix typos, sources, or factual errors. Changes to an argument are discussed with the lead author to reach consensus. If there is no consensus, you’re welcome to write a response article. We don’t overwrite differing voices; we let them stand side by side."
              zh="錯字、出處、事實錯誤，任何人都能直接修正；涉及論點的修改，與主筆討論取得共識。若無共識，歡迎另寫回應文章——我們不覆蓋不同的聲音，而是讓它們並陳。"
            />
          </p>
          <div className="flow">
            {steps.map(([en, zh], i) => (
              <span key={en} style={{ display: "contents" }}>
                {i > 0 && <span className="sep">→</span>}
                <span className={i === steps.length - 1 ? "step end" : "step"}><T en={en} zh={zh} /></span>
              </span>
            ))}
          </div>
          <div className="grid g3" style={{ marginTop: 28 }}>
            {infoCards.map((c) => (
              <div className="card" key={c.en}>
                <h3><T en={c.en} zh={c.zh} /></h3>
                <p><T en={c.enText} zh={c.zhText} /></p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="roles">
        <div className="wrap">
          <h2><T en="Community roles" zh="社群角色" /></h2>
          <p className="sub"><T en="Each role can do everything below it. Roles are assigned on the website by subject advisors and administrators." zh="每個角色都能做下一階的所有事。角色由領域顧問與管理員在網站上指派。" /></p>
          <ol className="role-ladder">
            {[...ROLES].reverse().map((r) => (
              <li key={r} className="card">
                <h3><T en={ROLE_LABELS[r][0]} zh={ROLE_LABELS[r][1]} /></h3>
                <p><T en={ROLE_DESCRIPTIONS[r][0]} zh={ROLE_DESCRIPTIONS[r][1]} /></p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="git">
        <div className="wrap">
          <div className="tile git-box">
            <h2><T en="Comfortable with Git?" zh="熟悉 Git？" /></h2>
            <p className="muted"><T en="Totally optional. If you like working with files, you can also suggest changes on GitHub." zh="完全是選擇性的。如果你習慣處理檔案，也可以在 GitHub 上提出修改。" /></p>
            <a className="pill line" href={`${REPO}/blob/main/CONTRIBUTING.md`}><T en="Read the GitHub guide" zh="閱讀 GitHub 指南" /></a>
          </div>
        </div>
      </section>
    </main>
  );
}
