import type { Metadata } from "next";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";

export const metadata: Metadata = { title: "About · 關於" };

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

const phases = [
  { en: "Phase 1 · Prototype", zh: "第一階段・原型", enText: "Set up rules, templates, and the first articles | GitHub + Markdown + GitHub Pages", zhText: "建立規則、範本與首批專題｜GitHub＋Markdown＋GitHub Pages" },
  { en: "Phase 2 · Website", zh: "第二階段・網站化", enText: "Browse by category, full-text search, linked knowledge cards | Static site framework, content still stored in Git", zhText: "分類瀏覽、全文搜尋、知識卡互連｜靜態網站框架，內容仍存於 Git" },
  { en: "Phase 3 · Easy Editing", zh: "第三階段・低門檻編輯", enText: "People who don’t know Git can edit and discuss directly on the web", zhText: "不會 Git 的人也能在網頁上直接編輯與討論" },
  { en: "Phase 4 · Ecosystem", zh: "第四階段・生態系", enText: "Partner with schools, local history groups, and research institutions; offer an open API and teaching materials", zhText: "與學校、地方文史團體、研究機構合作，提供開放 API 與教案" },
];

export default function AboutPage() {
  return (
    <main>
      <PageIntro
        emoji="🔍"
        eyebrow={<T en="About" zh="關於" />}
        title={<T en="Why “Translation”?" zh="為什麼需要「轉譯」" />}
        lead={
          <T
            en="Taiwan Studies has produced a wealth of research, yet most of it stays in places cut off from one another. By “translation” we don’t mean converting between languages. We mean turning expert knowledge into forms the public can understand, use, and discuss, without losing its evidence base."
            zh="臺灣學的研究成果豐碩，卻多半停留在彼此隔絕的地方。「轉譯」指的不是翻譯語言，而是把專業知識轉換成公眾能理解、能使用、能對話的形式，同時保留它的證據基礎。"
          />
        }
      />

      <section>
        <div className="wrap">
          <h2><T en="Where Knowledge Gets Stuck" zh="知識卡在哪裡" /></h2>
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

      <section>
        <div className="wrap">
          <h2><T en="A Wikipedia That Allows Interpretation" zh="允許詮釋的維基百科" /></h2>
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
