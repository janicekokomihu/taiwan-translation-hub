"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

/**
 * 選擇通道（訪客／在地人），存在 cookie 裡。
 * cookie 會隨每次請求送到伺服器，所以伺服器在畫首頁之前就知道要畫哪一個版本，不會先閃一下錯的。
 * null：清除選擇，回到「入境大廳」重新挑。
 */
export async function setLane(lane: "visitor" | "local" | null) {
  const store = await cookies();
  if (lane === null) {
    store.delete("lane");
  } else {
    store.set("lane", lane, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365, // 記住一年
      sameSite: "lax", // 只在本站使用，不給其他網站讀
      httpOnly: true, // 只有伺服器讀得到，網頁裡的程式碼碰不到
    });
  }
  revalidatePath("/");
}
