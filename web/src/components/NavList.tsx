import Link from "next/link";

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
  { key: "about", items: [{ href: "/about", en: "About", zh: "關於" }] },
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
              <span lang="en">{g.set[0]}</span>
              <span lang="zh-Hant-TW">{g.set[1]}</span>
            </li>
          )}
          {g.items.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined}>
                {g.key === "you" && <span className="nav-spark" aria-hidden="true">✦</span>}
                <span lang="en">{l.en} <small>{l.zh}</small></span>
                <span lang="zh-Hant-TW">{l.zh} <small>{l.en}</small></span>
              </Link>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );
}
