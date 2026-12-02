import Link from "next/link";
import { lookup } from "@/i18n/dict";
import { DICT_LANGS } from "@/i18n/langs";

type NavItem = { href: string; en: string; zh: string };

// 主選單分成三組：
// 1. For You（個人化入口，排第一）
// 2. 探索（專題文章、知識卡、Fun Fact 三層知識）—— 視覺上框成一組
// 3. 關於（位置待定，暫時放最後）
const groups: { key: string; set?: [en: string, zh: string]; items: NavItem[] }[] = [
  { key: "you", items: [{ href: "/for-you", en: "For You", zh: "為你推薦" }] },
  {
    key: "layers",
    set: ["Discover", "探索"],
    items: [
      { href: "/explore", en: "Map", zh: "地圖" },
      { href: "/album", en: "Album", zh: "相簿" },
      { href: "/articles", en: "Articles", zh: "專題文章" },
      { href: "/cards", en: "Knowledge Cards", zh: "知識卡" },
      { href: "/fun-facts", en: "Fun Facts", zh: "趣聞" },
    ],
  },
  {
    key: "about",
    items: [
      { href: "/contribute", en: "Contribute", zh: "參與共編" },
      { href: "/about", en: "About", zh: "關於" },
    ],
  },
];

/**
 * 主選單本體（純畫面，不讀網址）。
 * pathname 為 null 時不標示目前頁面 —— 用在 Suspense 等待期間，先顯示連結本身。
 */
export default function NavList({ pathname }: { pathname: string | null }) {
  // 「我想知道」（/wishes）屬於專題文章區，所以也讓「專題文章」反白
  const isActive = (href: string) =>
    !!pathname && (pathname === href || pathname.startsWith(href + "/") || (href === "/articles" && pathname.startsWith("/wishes")));

  return (
    <nav className="full" aria-label="Main">
      {groups.map((g) => (
        // 三層知識那一組用 aria-label 告訴螢幕閱讀器「這是一組」
        <ul key={g.key} className={`nav-group nav-${g.key}`} aria-label={g.set ? g.set[0] : undefined}>
          {g.set && (
            <li className="nav-set-label" aria-hidden="true">
              <Label en={g.set[0]} zh={g.set[1]} />
            </li>
          )}
          {g.items.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
                {g.key === "you" && <span className="nav-spark" aria-hidden="true">✦</span>}
                <Label en={l.en} zh={l.zh} withSub />
              </Link>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );
}

/**
 * 選單文字：目前語言為主，旁邊小字附上中文（中文模式則附英文）。
 * 日、韓、法文查字典，查不到就顯示英文。
 */
function Label({ en, zh, withSub = false }: { en: string; zh: string; withSub?: boolean }) {
  const missing = DICT_LANGS.filter((l) => !lookup(l, en));
  return (
    <>
      <span lang="en" data-t={["en", ...missing].join(" ")}>{en}{withSub && <> <small lang="zh-Hant-TW">{zh}</small></>}</span>
      <span lang="zh-Hant-TW" data-t="zh-Hant-TW">{zh}{withSub && <> <small lang="en">{en}</small></>}</span>
      {DICT_LANGS.filter((l) => lookup(l, en)).map((l) => (
        <span key={l} lang={l} data-t={l}>{lookup(l, en)}{withSub && <> <small lang="zh-Hant-TW">{zh}</small></>}</span>
      ))}
    </>
  );
}
