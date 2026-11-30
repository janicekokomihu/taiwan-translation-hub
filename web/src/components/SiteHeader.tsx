import Link from "next/link";
import T from "./T";
import LangToggle from "./LangToggle";

export default function SiteHeader() {
  return (
    <header className="top">
      <div className="wrap">
        {/* Link 是 Next.js 的連結元件：站內換頁不必重新載入整個網頁 */}
        <Link className="brand" href="/">
          <T en="Taiwan Translation Hub" zh="臺灣轉譯站" />
        </Link>
        <nav>
          <Link href="/#concept"><T en="Concept" zh="設計概念" /></Link>
          <Link href="/#principles"><T en="Principles" zh="編輯原則" /></Link>
          <Link href="/#how"><T en="How to Edit" zh="如何共編" /></Link>
          <Link href="/#roadmap"><T en="Roadmap" zh="發展階段" /></Link>
        </nav>
        <LangToggle />
      </div>
    </header>
  );
}
