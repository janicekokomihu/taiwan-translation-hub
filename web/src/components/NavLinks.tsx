"use client"; // usePathname 需要知道瀏覽器目前的網址，所以是 Client Component

import Link from "next/link";
import { usePathname } from "next/navigation";
import T from "./T";

const links = [
  { href: "/articles", en: "Articles", zh: "專題文章" },
  { href: "/cards", en: "Knowledge Cards", zh: "知識卡" },
  { href: "/fun-facts", en: "Fun Facts", zh: "Fun Fact" },
  { href: "/contribute", en: "Contribute", zh: "參與共編" },
  { href: "/about", en: "About", zh: "關於" },
];

export default function NavLinks() {
  const pathname = usePathname(); // 例如 "/cards"

  return (
    <nav>
      {links.map((l) => {
        const active = pathname === l.href || pathname.startsWith(l.href + "/");
        return (
          <Link
            key={l.href}
            href={l.href}
            className={active ? "active" : undefined}
            aria-current={active ? "page" : undefined} // 告訴螢幕閱讀器「這是目前頁面」
          >
            <T en={l.en} zh={l.zh} />
          </Link>
        );
      })}
    </nav>
  );
}
