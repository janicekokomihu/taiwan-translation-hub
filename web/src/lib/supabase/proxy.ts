import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * 每個請求進來時先執行：檢查登入憑證，快過期就換一張新的，並寫回 cookie。
 * 這樣使用者才不會用一用突然被登出。
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          // 同時更新「這次請求」和「回給瀏覽器的回應」裡的 cookie
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // Supabase 會附上「不要快取這個回應」的設定，避免別人看到你的登入頁面
          Object.entries(headers ?? {}).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // 呼叫一次，讓 Supabase 檢查並在需要時更新憑證（不要刪掉這行）
  await supabase.auth.getClaims();

  return response;
}
