import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * 在「伺服器」上使用的 Supabase 連線：Server Component、Server Action、Route Handler 都用這個。
 * 登入狀態存在 cookie 裡，所以要告訴 Supabase 怎麼讀（getAll）、怎麼寫（setAll）cookie。
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component 不能寫 cookie，會跑到這裡。
            // 沒關係：proxy.ts 每次請求都會負責更新 cookie。
          }
        },
      },
    },
  );
}
