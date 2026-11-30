"use client"; // usePathname 需要知道瀏覽器目前的網址，所以是 Client Component

import { usePathname } from "next/navigation";
import NavList from "./NavList";

/** 讀目前網址，把「現在這頁」標示出來。使用時要包在 <Suspense> 裡（網址是執行時才知道的資料） */
export default function NavLinks() {
  return <NavList pathname={usePathname()} />;
}
