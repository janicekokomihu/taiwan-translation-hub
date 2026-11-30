import Link from "next/link";

// 主選單五個連結；另一種語言以小字附在旁邊，兩種讀者都看得懂
const links = [
  { href: "/articles", en: "Articles", zh: "專題文章" },
  { href: "/cards", en: "Knowledge Cards", zh: "知識卡" },
  { href: "/fun-facts", en: "Fun Facts", zh: "趣聞" },
  { href: "/for-you", en: "For You", zh: "為你推薦" },
  { href: "/about", en: "About", zh: "關於" },
];

/**
 * 主選單本體（純畫面，不讀網址）。
 * pathname 為 null 時不標示目前頁面 —— 用在 Suspense 等待期間，先顯示連結本身。
 */
export default function NavList({ pathname }: { pathname: string | null }) {
  return (
    <nav className="full" aria-label="Main">
      <ul>
        {links.map((l) => {
          const active = !!pathname && (pathname === l.href || pathname.startsWith(l.href + "/"));
          return (
            <li key={l.href}>
              <Link href={l.href} aria-current={active ? "page" : undefined}>
                <span lang="en">{l.en} <small>{l.zh}</small></span>
                <span lang="zh-Hant-TW">{l.zh} <small>{l.en}</small></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
