import type { Metadata } from "next";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = { title: "Contribute · 參與共編" };

const REPO = "https://github.com/janicekokomihu/taiwan-translation-hub";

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

export default function ContributePage() {
  return (
    <main>
      <PageIntro
        emoji="🤝"
        eyebrow={<T en="Contribute" zh="參與共編" />}
        title={<T en="Write With Us" zh="一起來寫" />}
        lead={<T en="Anyone can contribute. Here are the principles we write by and how co-editing works." zh="所有人都能參與。以下是我們的編輯原則，以及共編的運作方式。" />}
      >
        <div className="cta">
          <a className="btn primary" href={`${REPO}/blob/main/CONTRIBUTING.md`}><T en="Read the full guide" zh="閱讀完整編輯指南" /></a>
        </div>
      </PageIntro>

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
    </main>
  );
}
