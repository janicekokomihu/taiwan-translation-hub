"use client"; // usePathname 需要知道瀏覽器目前的網址，所以是 Client Component

import Link from "next/link";
import { usePathname } from "next/navigation";

// 主選單四個連結；另一種語言以小字附在旁邊，兩種讀者都看得懂
const links = [
  { href: "/articles", en: "Articles", zh: "專題文章" },
  { href: "/cards", en: "Knowledge Cards", zh: "知識卡" },
  { href: "/fun-facts", en: "Fun Facts", zh: "趣聞" },
  { href: "/about", en: "About", zh: "關於" },
];

export default function NavLinks() {
  const pathname = usePathname(); // 例如 "/cards"

  return (
    <nav className="full" aria-label="Main">
      <ul>
        {links.map((l) => {
          const active = pathname === l.href || pathname.startsWith(l.href + "/");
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
