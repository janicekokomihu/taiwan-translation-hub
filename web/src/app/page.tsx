import Link from "next/link";
import T from "@/components/T";
import NewsletterForm from "@/components/NewsletterForm";
import LayersIllustration from "@/components/LayersIllustration";
import { layers } from "@/content/layers";

const REPO = "https://github.com/janicekokomihu/taiwan-translation-hub";

// 首頁的數字：都是網站設計裡真實存在的數字，不是假的統計
const numbers = [
  { n: "3", label: ["Layers", "層知識"], note: ["articles, knowledge cards, fun facts", "專題、知識卡、Fun Fact"] },
  { n: "9", label: ["Categories", "個分類"], note: ["from history to everyday life", "從歷史到日常生活"] },
  { n: "5", label: ["Roles", "種角色"], note: ["reader to subject advisor", "從讀者到領域顧問"] },
] as const;

const faqs = [
  {
    q: ["Is this just another Wikipedia?", "這不就是另一個維基百科？"],
    a: [
      "No. We borrow Wikipedia’s openness, but articles here may argue a point, as long as they are signed, sourced, and present other views.",
      "不是。我們借用維基百科的開放精神，但這裡的專題可以提出論點，只要署名、附出處，並且並陳不同看法。",
    ],
  },
  {
    q: ["Who can write?", "誰可以寫？"],
    a: [
      "Anyone who logs in can share fun facts. Editors improve knowledge cards, and lead authors write signed articles.",
      "登入的人都能分享 Fun Fact；編者改進知識卡；主筆撰寫署名專題。",
    ],
  },
  {
    q: ["What does “unverified” mean?", "「未查證」是什麼意思？"],
    a: [
      "Fun facts are shared without a source. Once someone finds a reliable one, a reviewer can promote the fact to a knowledge card.",
      "Fun Fact 分享時不需附出處；有人找到可靠出處後，審閱者就能把它升級為知識卡。",
    ],
  },
  {
    q: ["Can I write in Taiwanese, Hakka, or an Indigenous language?", "可以用台語、客語或原住民族語寫嗎？"],
    a: [
      "Yes. Taiwanese Mandarin comes first, and versions in Taiwanese Hokkien, Hakka, Indigenous languages, and English are encouraged.",
      "可以。以臺灣華語為主，並鼓勵台語、客語、原住民族語與英語版本。",
    ],
  },
  {
    q: ["Who owns what I write?", "我寫的內容歸誰？"],
    a: [
      "You keep the credit. Text is published under CC BY-SA 4.0, so anyone may reuse it with attribution under the same license.",
      "你保有署名。文字以 CC BY-SA 4.0 授權發布，任何人都能在標示出處、以相同授權分享的條件下再利用。",
    ],
  },
  {
    q: ["Do I need to know Git?", "需要會用 Git 嗎？"],
    a: [
      "No. You log in with just your email, and web editing is rolling out layer by layer. People who like Git can also contribute on GitHub.",
      "不需要。只要 Email 就能登入，網頁編輯功能正逐層上線；熟悉 Git 的人也可以直接在 GitHub 參與。",
    ],
  },
] as const;

export default function Home() {
  return (
    <main className="wrap home">
      {/* ② 主視覺：大標題磚＋三個數字磚＋信任說明條 */}
      <section className="bento hero-bento" aria-labelledby="hero-title">
        <div className="tile t-hero raised">
          <span className="label"><T en="Open encyclopedia of Taiwan Studies" zh="開放共編的臺灣學百科" /></span>
          <div>
            <h1 id="hero-title" className="display-xl">
              <T en="What Taiwan means, written by everyone." zh="臺灣意味著什麼，由所有人一起寫。" />
            </h1>
            <p className="lead">
              <T
                en="Research turned into readable, sourced essays, plus knowledge cards anyone can edit and fun facts anyone can share."
                zh="把研究轉譯成好讀、有出處的專題文章，再加上人人可編的知識卡，與人人可分享的 Fun Fact。"
              />
            </p>
            <div className="actions">
              <Link className="pill dark" href="/articles"><T en="Read the articles" zh="閱讀專題文章" /></Link>
              <Link className="pill line" href="/contribute"><T en="How co-editing works" zh="共編怎麼運作" /></Link>
            </div>
          </div>
        </div>
        {numbers.map((x) => (
          <div className="tile t-num" key={x.n}>
            <span className="label"><T en={x.label[0]} zh={x.label[1]} /></span>
            <b className="num">{x.n}</b>
            <p><T en={x.note[0]} zh={x.note[1]} /></p>
          </div>
        ))}
        <div className="tile t-trust">
          <span className="dot"><b><T en="Open source" zh="開放原始碼" /></b></span>
          <span><T en="CC BY-SA 4.0 licensed" zh="CC BY-SA 4.0 授權" /></span>
          <span><T en="Every edit versioned in Git" zh="每次修改都有 Git 版本紀錄" /></span>
          <span><T en="Fun facts always labeled unverified" zh="Fun Fact 一律標示未查證" /></span>
        </div>
      </section>

      {/* ③ 電子報：標題在左、Email 欄位在右 */}
      <section className="band" aria-labelledby="nl-title">
        <div className="tile split">
          <div>
            <h2 id="nl-title"><T en="Follow the project" zh="追蹤計畫近況" /></h2>
            <p className="muted">
              <T
                en="An occasional email when new articles, features, or ways to help arrive. No spam."
                zh="有新專題、新功能或新的參與方式時，偶爾寄一封信給你。不會濫發。"
              />
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>

      {/* ④ 最新專題：目前還沒有文章，誠實顯示空狀態 */}
      <section className="band" aria-labelledby="latest-title">
        <div className="band-head">
          <h2 id="latest-title"><T en="Latest articles" zh="最新專題" /></h2>
          <Link className="text-link" href="/articles"><T en="All articles →" zh="所有專題 →" /></Link>
        </div>
        <div className="bento">
          <div className="tile t-art bleed">
            <LayersIllustration />
          </div>
          <div className="tile t-art-text">
            <span className="label"><T en="Nothing published yet" zh="尚未刊出任何專題" /></span>
            <h3><T en="The first article could be yours." zh="第一篇專題，可以是你寫的。" /></h3>
            <p className="muted">
              <T
                en="Every article here will show its title, author, and date, and link its facts to knowledge cards. Start from the template."
                zh="每篇專題都會標示標題、作者與日期，並把關鍵事實連到知識卡。從範本開始吧。"
              />
            </p>
            <dl className="meta-list">
              <div><dt><T en="Title" zh="標題" /></dt><dd><T en="Your thesis, in one line" zh="一句話說出你的論點" /></dd></div>
              <div><dt><T en="Author" zh="作者" /></dt><dd><T en="Signed by you" zh="由你署名" /></dd></div>
              <div><dt><T en="Date" zh="日期" /></dt><dd><T en="Set when published" zh="刊出時自動記錄" /></dd></div>
            </dl>
            <div className="actions">
              <a className="pill dark" href={`${REPO}/blob/main/articles/_template.md`}><T en="Open the template" zh="開啟範本" /></a>
            </div>
          </div>
        </div>
      </section>

      {/* ⑤ 介紹卡：主角是「計畫本身」，不放虛構人物 */}
      <section className="band" aria-labelledby="bio-title">
        <div className="bento">
          <article className="tile t-bio">
            <div className="portrait" aria-hidden="true"><span>轉</span></div>
            <span className="label"><T en="The project" zh="關於這個計畫" /></span>
            <h2 id="bio-title"><T en="Taiwan Translation Hub" zh="臺灣轉譯站" /></h2>
            <p className="muted">
              <T
                en="A Wikipedia that allows interpretation: open to everyone, traceable in every version, and checkable at every source."
                zh="一部允許詮釋的維基百科：人人可編、版本可溯、來源可查。"
              />
            </p>
            <div className="actions bottom">
              <a className="pill dark" href={REPO}>GitHub ↗</a>
              <Link className="pill line" href="/about"><T en="Read the story" zh="看完整介紹" /></Link>
            </div>
          </article>
          <div className="tile t-layers">
            <span className="label"><T en="Three layers" zh="三層知識" /></span>
            <ol className="layer-rows">
              {layers.map((l, i) => (
                <li key={l.href}>
                  <Link href={l.href}>
                    <span className="idx">0{i + 1}</span>
                    <span>
                      <b><T en={l.name[0]} zh={l.name[1]} /></b>
                      <span className="muted"><T en={l.lead[0]} zh={l.lead[1]} /></span>
                    </span>
                    <span className="go-arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ⑥ 社群之聲：還沒有真實的引言，所以誠實地邀請第一位 */}
      <section className="band" aria-labelledby="voices-title">
        <div className="band-head">
          <h2 id="voices-title"><T en="Voices" zh="社群之聲" /></h2>
        </div>
        <div className="tile voice-row">
          <blockquote>
            <p>
              <T
                en="This space is saved for the first real voice from our community: what Taiwan means to you, in your own words."
                zh="這個位置留給社群的第一個真實聲音：用你自己的話，說說臺灣對你意味著什麼。"
              />
            </p>
          </blockquote>
          <div className="voice-who">
            <span className="avatar empty" aria-hidden="true" />
            <div>
              <b><T en="Could be you" zh="也許就是你" /></b>
              <span className="muted"><T en="Reader, writer, or researcher" zh="讀者、作者或研究者" /></span>
            </div>
            <Link className="text-link" href="/fun-facts"><T en="Share a fun fact →" zh="分享一則 Fun Fact →" /></Link>
          </div>
        </div>
      </section>

      {/* ⑦ 常見問題：兩欄，全部展開 */}
      <section className="band" aria-labelledby="faq-title">
        <div className="band-head">
          <h2 id="faq-title"><T en="Questions" zh="常見問題" /></h2>
        </div>
        <dl className="faq">
          {faqs.map((f) => (
            <div className="tile" key={f.q[0]}>
              <dt><T en={f.q[0]} zh={f.q[1]} /></dt>
              <dd><T en={f.a[0]} zh={f.a[1]} /></dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ⑧ 結尾面板 */}
      <section className="band" aria-labelledby="close-title">
        <div className="tile closing">
          <h2 id="close-title" className="display-l"><T en="Taiwan is still being written." zh="臺灣，還在被書寫。" /></h2>
          <p>
            <T
              en="Bring a fact, a source, a question, or a whole argument. Every layer has room for you."
              zh="帶來一則事實、一個出處、一個問題，或一整套論點。每一層都有你的位置。"
            />
          </p>
          <div className="actions">
            <Link className="pill light" href="/contribute"><T en="Start writing" zh="開始撰寫" /></Link>
            <Link className="pill ghost-inverse" href="/login"><T en="Log in" zh="登入" /></Link>
          </div>
        </div>
      </section>
    </main>
  );
}
