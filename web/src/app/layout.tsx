import type { Metadata } from "next";
import { Bricolage_Grotesque, Noto_Sans_TC, Space_Mono } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ScrollReveal from "@/components/ScrollReveal";
import "./globals.css";

// 中文字型檔很大，preload: false 表示不在一開始就整包下載，用到時才載入
const sans = Noto_Sans_TC({
  weight: ["400", "500", "700", "900"],
  variable: "--font-sans",
  preload: false,
});
// 英文標題：粗胖、有個性的展示字型（variable font：一個檔案包含所有粗細）
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
});
// 貼紙、小標籤：打字機風格的等寬字
const mono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  // default：首頁的標題；template：其他頁的標題，%s 會換成該頁自己設定的名稱
  title: {
    default: "Taiwan Translation Hub｜臺灣轉譯站",
    template: "%s｜Taiwan Translation Hub",
  },
  description:
    "An open, collaborative encyclopedia of Taiwan Studies: not only what Taiwan is, but what Taiwan means. 開放共編的臺灣學專題百科：不只記錄臺灣是什麼，更詮釋臺灣意味著什麼。",
};

// 在畫面出現「之前」執行：標記 JS 可用，並套用訪客上次選的語言（避免先閃一下英文）
const initScript = `
document.documentElement.classList.add('js');
try {
  var saved = localStorage.getItem('lang');
  if (saved === 'en' || saved === 'zh-Hant-TW') document.documentElement.lang = saved;
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <SiteHeader />
        <ScrollReveal />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
