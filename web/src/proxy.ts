import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Proxy（Next.js 16 以前叫 Middleware）：每個請求到達頁面「之前」都會先經過這裡
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // 圖片、字型、favicon 等靜態檔案不需要檢查登入，跳過以節省時間
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
