"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** 登出：清掉登入憑證，回到首頁 */
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
