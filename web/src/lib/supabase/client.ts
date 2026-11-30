import { createBrowserClient } from "@supabase/ssr";

/** 在「瀏覽器」上使用的 Supabase 連線：給 Client Component 用（目前還沒用到，之後做論壇會用） */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
