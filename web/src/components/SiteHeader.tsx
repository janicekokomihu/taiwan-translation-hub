import { Suspense } from "react";
import Link from "next/link";
import T from "./T";
import NavLinks from "./NavLinks";
import LangToggle from "./LangToggle";
import AuthLink from "./AuthLink";

export default function SiteHeader() {
  return (
    <header className="top">
      <div className="wrap">
        {/* Link 是 Next.js 的連結元件：站內換頁不必重新載入整個網頁 */}
        <Link className="brand" href="/">
          <T en="Taiwan Translation Hub" zh="臺灣轉譯站" />
        </Link>
        <NavLinks />
        <div className="header-actions">
          {/* Suspense：查登入狀態的這一小塊稍後補上，其他部分先顯示 */}
          <Suspense fallback={<span className="auth-link placeholder" aria-hidden="true" />}>
            <AuthLink />
          </Suspense>
          <LangToggle />
        </div>
      </div>
    </header>
  );
}
