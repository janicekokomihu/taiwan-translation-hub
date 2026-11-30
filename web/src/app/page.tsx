import T from "@/components/T";
import ScrollReveal from "@/components/ScrollReveal";

const REPO = "https://github.com/janicekokomihu/taiwan-translation-hub";

/* ───────── 資料：要改文字，改這裡就好 ───────── */

const gaps = [
  {
    en: "Academic Papers", zh: "學術論文",
    enText: "Rigorous and well-sourced, but dense with jargon, hard to access, and read by few.",
    zhText: "嚴謹有據，但術語密集、門檻高，讀者有限。",
  },
  {
    en: "Online Encyclopedias", zh: "線上百科",
    enText: "Open and collaborative, but neutrality rules and bans on original interpretation make it hard to explain why something matters.",
    zhText: "開放共編，但要求中立、禁止原創詮釋，難以說明「為什麼重要」。",
  },
  {
    en: "News & Social Media", zh: "新聞與社群",
    enText: "Fast-spreading, but fragmented, often unsourced, and easily oversimplified or manipulated.",
    zhText: "傳播快速，但片段化、缺少出處，容易被簡化或操作。",
  },
];

// 表格每一列：[項目, 維基百科, 學術期刊, 臺灣轉譯站]，每格都是 [英文, 中文]
const compareRows: [string, string][][] = [
  [["Who writes", "誰能寫"], ["Everyone", "所有人"], ["Professional researchers", "專業研究者"], ["Everyone (lead authors + co-editors)", "所有人（主筆＋共編）"]],
  [["Viewpoints?", "能否有觀點"], ["No, must be neutral", "否，須中立"], ["Yes, the author is responsible", "是，作者負責"], ["Yes, but state your position and present other views", "是，但須標明立場並並陳他說"]],
  [["Original interpretation", "原創詮釋"], ["Prohibited", "禁止"], ["Encouraged", "鼓勵"], ["Encouraged, but must be sourced", "鼓勵，但須有據可查"]],
  [["Revision", "修訂方式"], ["Continuous co-editing", "持續共編"], ["Fixed after publication", "出版後固定"], ["Continuous co-editing + archived versions", "持續共編＋版本存檔"]],
  [["Quality control", "品質把關"], ["Community", "社群"], ["Peer review", "同儕審查"], ["Community review + subject advisors", "社群審閱＋領域顧問"]],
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
    en: "Community Roles", zh: "社群角色",
    enText: "Readers · Editors · Lead Authors · Reviewers · Subject Advisors. Major rules are decided through open discussion and community consensus.",
    zhText: "讀者・編者・主筆・審閱者・領域顧問。重大規則以公開討論、社群共識決定。",
  },
  {
    en: "Multilingual Writing", zh: "多語書寫",
    enText: "Taiwanese Mandarin comes first, and we encourage versions in Taiwanese Hokkien, Hakka, Indigenous languages, and English.",
    zhText: "以臺灣華語為主，鼓勵臺灣台語、客語、原住民族語與英語版本。",
  },
];

const phases = [
  { en: "Phase 1 · Prototype", zh: "第一階段・原型", enText: "Set up rules, templates, and the first articles | GitHub + Markdown + GitHub Pages", zhText: "建立規則、範本與首批專題｜GitHub＋Markdown＋GitHub Pages" },
  { en: "Phase 2 · Website", zh: "第二階段・網站化", enText: "Browse by category, full-text search, linked knowledge cards | Static site framework, content still stored in Git", zhText: "分類瀏覽、全文搜尋、知識卡互連｜靜態網站框架，內容仍存於 Git" },
  { en: "Phase 3 · Easy Editing", zh: "第三階段・低門檻編輯", enText: "People who don’t know Git can edit and discuss directly on the web", zhText: "不會 Git 的人也能在網頁上直接編輯與討論" },
  { en: "Phase 4 · Ecosystem", zh: "第四階段・生態系", enText: "Partner with schools, local history groups, and research institutions; offer an open API and teaching materials", zhText: "與學校、地方文史團體、研究機構合作，提供開放 API 與教案" },
];

/* ───────── 頁面 ───────── */

export default function Home() {
  return (
    <main>
      <ScrollReveal />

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
          <a className="btn primary" href={`${REPO}/tree/main/articles`}><T en="Read Articles" zh="閱讀專題文章" /></a>
          <a className="btn ghost" href={`${REPO}/blob/main/CONTRIBUTING.md`}><T en="Contribute" zh="參與編輯" /></a>
        </div>
      </div>

      <section>
        <div className="wrap">
          <h2><T en="Why “Translation”?" zh="為什麼需要「轉譯」" /></h2>
          <p className="sub">
            <T
              en="Taiwan Studies has produced a wealth of research, yet most of it stays in places cut off from one another. By “translation” we don’t mean converting between languages. We mean turning expert knowledge into forms the public can understand, use, and discuss, without losing its evidence base."
              zh="臺灣學的研究成果豐碩，卻多半停留在彼此隔絕的地方。「轉譯」指的不是翻譯語言，而是把專業知識轉換成公眾能理解、能使用、能對話的形式，同時保留它的證據基礎。"
            />
          </p>
          <div className="grid g3">
            {gaps.map((c) => (
              <div className="card" key={c.en}>
                <h3><T en={c.en} zh={c.zh} /></h3>
                <p><T en={c.enText} zh={c.zhText} /></p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="concept">
        <div className="wrap">
          <h2><T en="Core Design: Three Layers of Knowledge" zh="核心設計：三層知識架構" /></h2>
          <p className="sub">
            <T
              en="Open collaboration, opinionated interpretation, and casual curiosity may seem at odds. We split content into three layers with different rules, so readers can always tell interpretation from fact, and fact from hearsay."
              zh="開放共編、有觀點的詮釋、隨手分享的好奇心，看似彼此矛盾。我們把內容分成三層，各自適用不同規則，讓讀者分得清哪些是詮釋、哪些是事實、哪些還只是聽說。"
            />
          </p>
          <div className="layers">
            <div className="layer top">
              <div className="tag">
                <T en="Articles" zh="專題文章" />
                <small><T en="Interpretation layer · what it means" zh="詮釋層・意味著什麼" /></small>
              </div>
              <ul>
                <li><T en="Signed by a lead author, with a clear thesis and a statement of position" zh="有主筆署名，有明確論點與立場聲明" /></li>
                <li><T en="The community can propose revisions, additions, and counterarguments" zh="社群可提出修訂、補充與反方觀點" /></li>
                <li><T en="Each article includes an “argument map” and “further conversations”" zh="每篇附「論點地圖」與「延伸對話」" /></li>
              </ul>
            </div>
            <div className="arrow"><T en="▲ Articles cite knowledge cards as their factual basis" zh="▲ 專題引用知識卡作為事實依據" /></div>
            <div className="layer base">
              <div className="tag">
                <T en="Knowledge Cards" zh="知識卡" />
                <small><T en="Fact layer · what it is" zh="事實層・是什麼" /></small>
              </div>
              <ul>
                <li><T en="Short entries on people, events, places, concepts, and sources" zh="人物、事件、地點、概念、文獻的短條目" /></li>
                <li><T en="Neutral, verifiable, and written by everyone together" zh="中立、可驗證，所有人共同編寫" /></li>
                <li><T en="Reusable across many articles as a shared factual foundation" zh="可被多篇專題重複引用，成為共同的事實底座" /></li>
              </ul>
            </div>
            <div className="arrow"><T en="▲ Once a reliable source is found, a fun fact can be promoted to a knowledge card" zh="▲ 找到可靠出處後，Fun Fact 可升級為知識卡" /></div>
            <div className="layer fun">
              <div className="tag">
                Fun Fact
                <small><T en="Curiosity layer · what people say" zh="好奇層・聽說是這樣" /></small>
                <span className="badge"><T en="Unverified" zh="未查證" /></span>
              </div>
              <ul>
                <li><T en="Anyone can share one quickly, with no source required" zh="任何人都能隨手分享，不必附出處" /></li>
                <li><T en="Always labeled “unverified,” so readers can judge for themselves" zh="一律標示「未查證」，讀者自行判斷" /></li>
                <li><T en="A playful entry point that sparks curiosity and leads to research" zh="輕鬆有趣的入口，引發好奇、帶出查證" /></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <h2><T en="Positioning: A Wikipedia That Allows Interpretation" zh="定位：允許詮釋的維基百科" /></h2>
          <p className="sub">
            <T
              en="We borrow Wikipedia’s principles (anyone can edit, every version is traceable, every source is checkable) and add the academic spirit of authors making arguments."
              zh="借用維基百科「人人可編、版本可溯、來源可查」的原理，加上學術刊物「作者提出論點」的精神。"
            />
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th><T en="Wikipedia" zh="維基百科" /></th>
                  <th><T en="Academic Journals" zh="學術期刊" /></th>
                  <th><T en="Taiwan Translation Hub" zh="臺灣轉譯站" /></th>
                </tr>
              </thead>
              <tbody>
                {compareRows.map((row) => (
                  <tr key={row[0][0]}>
                    {row.map(([en, zh], i) => (
                      <td key={i} className={i === 3 ? "hl" : undefined}><T en={en} zh={zh} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

      <section id="roadmap">
        <div className="wrap">
          <h2><T en="Roadmap" zh="發展階段" /></h2>
          <p className="sub">
            <T
              en="We start on GitHub: free and fully transparent. All content is plain text, so it can move to any system later without lock-in."
              zh="從零成本、完全透明的 GitHub 起步。內容皆為純文字，未來搬遷到任何系統都不會被綁死。"
            />
          </p>
          {phases.map((p) => (
            <div className="phase" key={p.en}>
              <b><T en={p.en} zh={p.zh} /></b>
              <span><T en={p.enText} zh={p.zhText} /></span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
