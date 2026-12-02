import type { Metadata } from "next";
import { Suspense } from "react";
import { Host_Grotesk, Instrument_Sans, Noto_Sans_TC } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WebPet from "@/components/pet/WebPet";
import "./globals.css";

// 標題字：Host Grotesk（variable font，一個檔案包含所有粗細）
const display = Host_Grotesk({ subsets: ["latin"], variable: "--font-display" });
// 內文字：Instrument Sans
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });
// 中文：Noto Sans TC。字型檔很大，preload: false 表示用到時才下載
const cjk = Noto_Sans_TC({ weight: ["400", "500", "700"], variable: "--font-cjk", preload: false });

export const metadata: Metadata = {
  // default：首頁的標題；template：其他頁的標題，%s 會換成該頁自己設定的名稱
  title: {
    default: "Taiwan Translation Hub｜臺灣轉譯站",
    template: "%s｜Taiwan Translation Hub",
  },
  description:
    "An open, collaborative encyclopedia of Taiwan Studies: not only what Taiwan is, but what Taiwan means. 開放共編的臺灣學專題百科：不只記錄臺灣是什麼，更詮釋臺灣意味著什麼。",
};

// 在畫面出現「之前」執行，避免先閃一下錯的語言或主題：
// 1. 標記 JS 可用  2. 套用上次選的語言（英、中、日、韓、法）  3. 套用上次選的主題（沒選過就跟隨系統設定）
const initScript = `
var d = document.documentElement;
d.classList.add('js');
try {
  var lang = localStorage.getItem('lang');
  if (['en', 'zh-Hant-TW', 'ja', 'ko', 'fr'].indexOf(lang) >= 0) d.lang = lang;
  var theme = localStorage.getItem('theme');
  if (theme !== 'light' && theme !== 'dark') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  d.dataset.theme = theme;
} catch (e) {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${display.variable} ${body.variable} ${cjk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        {/* 網站小寵物：要讀目前網址，所以包在 Suspense 裡；等待時先不顯示 */}
        <Suspense fallback={null}>
          <WebPet />
        </Suspense>
      </body>
    </html>
  );
}
