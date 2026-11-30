import Link from "next/link";
import T from "./T";
import NavLinks from "./NavLinks";
import LangToggle from "./LangToggle";

export default function SiteHeader() {
  return (
    <header className="top">
      <div className="wrap">
        {/* Link 是 Next.js 的連結元件：站內換頁不必重新載入整個網頁 */}
        <Link className="brand" href="/">
          <T en="Taiwan Translation Hub" zh="臺灣轉譯站" />
        </Link>
        <NavLinks />
        <LangToggle />
      </div>
    </header>
  );
}
