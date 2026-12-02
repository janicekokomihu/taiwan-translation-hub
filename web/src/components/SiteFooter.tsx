import Link from "next/link";
import T from "./T";

const REPO = "https://github.com/janicekokomihu/taiwan-translation-hub";

const columns = [
  {
    title: ["Read", "閱讀"],
    links: [
      { href: "/articles", label: ["Articles", "專題文章"] },
      { href: "/cards", label: ["Knowledge Cards", "知識卡"] },
      { href: "/fun-facts", label: ["Fun Facts", "趣聞"] },
      { href: "/travel", label: ["Travel kit", "旅行工具箱"] },
    ],
  },
  {
    title: ["Join", "參與"],
    links: [
      { href: "/contribute", label: ["How to contribute", "如何參與共編"] },
      { href: "/login", label: ["Log in", "登入"] },
      { href: "/account", label: ["My account", "我的帳號"] },
    ],
  },
  {
    title: ["Project", "計畫"],
    links: [
      { href: "/about", label: ["About", "關於"] },
      { href: `${REPO}#readme`, label: ["Design concept (README)", "設計概念（README）"] },
      { href: `${REPO}/blob/main/CONTRIBUTING.md`, label: ["Editing guide", "編輯指南"] },
    ],
  },
] as const;

/** 頁尾：上方分組連結，中間滿版的品牌名稱，下方社群連結、版權與說明 */
export default function SiteFooter() {
  return (
    <footer className="wrap site-footer">
      <div className="footer-cols">
        {columns.map((col) => (
          <div key={col.title[0]}>
            <h2 className="label"><T en={col.title[0]} zh={col.title[1]} /></h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  {l.href.startsWith("http") ? (
                    <a href={l.href}><T en={l.label[0]} zh={l.label[1]} /></a>
                  ) : (
                    <Link href={l.href}><T en={l.label[0]} zh={l.label[1]} /></Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="wordmark" aria-hidden="true">
        <span lang="en" data-t="en ja ko fr">Taiwan Translation Hub</span>
        <span lang="zh-Hant-TW" data-t="zh-Hant-TW">臺灣轉譯站</span>
      </p>

      <div className="footer-base">
        <a href={REPO} className="social">GitHub ↗</a>
        <span>
          <T
            en={<>© 2026 Taiwan Translation Hub contributors · Text under <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.en">CC BY-SA 4.0</a></>}
            zh={<>© 2026 臺灣轉譯站貢獻者 · 文字採用 <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant">CC BY-SA 4.0</a> 授權</>}
            ja={<>© 2026 Taiwan Translation Hub の貢献者 · 文章は <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ja">CC BY-SA 4.0</a> で提供</>}
            ko={<>© 2026 Taiwan Translation Hub 기여자 · 글은 <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ko">CC BY-SA 4.0</a>으로 제공</>}
            fr={<>© 2026 Contributeurs de Taiwan Translation Hub · Textes sous <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr">CC BY-SA 4.0</a></>}
          />
        </span>
        <span className="fine">
          {/* 愛心是裝飾，螢幕閱讀器會念出旁邊的文字「Love／愛」 */}
          <T
            en={<>Made with <span className="heart" aria-hidden="true">♥</span><span className="sr-only">love</span>. Built in the open. Every edit is versioned.</>}
            zh={<>用 <span className="heart" aria-hidden="true">♥</span><span className="sr-only">愛</span> 打造。公開建造，每次修改都有版本紀錄。</>}
            ja={<><span className="heart" aria-hidden="true">♥</span><span className="sr-only">愛</span>を込めて。オープンに開発し、すべての編集を版として記録しています。</>}
            ko={<><span className="heart" aria-hidden="true">♥</span><span className="sr-only">사랑</span>을 담아 만들었어요. 공개적으로 만들고, 모든 편집을 판으로 기록해요.</>}
            fr={<>Fait avec <span className="heart" aria-hidden="true">♥</span><span className="sr-only">amour</span>. Construit en public. Chaque modification est versionnée.</>}
          />
        </span>
      </div>
    </footer>
  );
}
