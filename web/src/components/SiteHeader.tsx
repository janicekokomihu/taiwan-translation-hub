import { Suspense } from "react";
import Link from "next/link";
import T from "./T";
import NavLinks from "./NavLinks";
import NavList from "./NavList";
import LangToggle from "./LangToggle";
import ThemeToggle from "./ThemeToggle";
import A11yMenu from "./A11yMenu";
import AuthLink from "./AuthLink";

/** 頁首：上排品牌＋操作按鈕，下排滿版的主選單 */
export default function SiteHeader() {
  return (
    <header className="wrap site-header">
      <div className="brandrow">
        {/* Link 是 Next.js 的連結元件：站內換頁不必重新載入整個網頁 */}
        <Link className="brand" href="/">
          <span className="mark" aria-hidden="true">轉</span>
          <span lang="en" data-t="en ja ko fr">Taiwan Translation Hub <small>臺灣轉譯站</small></span>
          <span lang="zh-Hant-TW" data-t="zh-Hant-TW">臺灣轉譯站 <small>Taiwan Translation Hub</small></span>
        </Link>
        <div className="actions">
          <A11yMenu />
          <span className="hide-narrow-theme"><ThemeToggle /></span>
          <LangToggle />
          {/* Suspense：查登入狀態的這一小塊稍後補上，其他部分先顯示 */}
          <Suspense fallback={<span className="pill line auth-placeholder" aria-hidden="true" />}>
            <AuthLink />
          </Suspense>
          {/* 手機版：空間小，改成一個「＋」按鈕，像社群 App */}
          <Link className="pill dark icon show-narrow" href="/write">
            <span aria-hidden="true">＋</span>
            <span className="sr-only"><T en="Start writing" zh="開始撰寫" /></span>
          </Link>
          <Link className="pill dark hide-narrow" href="/write">
            <T en="Start writing" zh="開始撰寫" />
          </Link>
        </div>
      </div>
      {/* 網址是執行時才知道的資料：等待時先顯示沒有標示目前頁面的選單 */}
      <Suspense fallback={<NavList pathname={null} />}>
        <NavLinks />
      </Suspense>
    </header>
  );
}
