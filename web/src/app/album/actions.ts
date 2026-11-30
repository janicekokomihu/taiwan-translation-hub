"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/roles";
import { ALBUM_BUCKET, isOwnImagePath } from "@/lib/media";
import { PLACE_BY_SLUG } from "@/content/places";

export type PhotoInput = {
  path: string; // 瀏覽器已上傳好的照片
  width: number;
  height: number;
  title: string;
  caption: string;
  alt: string;
  place: string;
  takenOn: string; // YYYY-MM-DD 或空字串
};
export type PhotoResult = { ok: false; field?: "title" | "alt" | "place" | "takenOn"; reason: "invalid" | "failed" | "needs-migration" };

export async function createPhoto(input: PhotoInput): Promise<PhotoResult> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const supabase = await createClient();
  const discard = () => supabase.storage.from(ALBUM_BUCKET).remove([input.path]);

  const title = input.title.trim();
  const caption = input.caption.trim();
  const alt = input.alt.trim();
  const today = new Date().toISOString().slice(0, 10);

  let problem: PhotoResult | null = null;
  if (!isOwnImagePath(input.path, user.id) || !Number.isInteger(input.width) || !Number.isInteger(input.height)) problem = { ok: false, reason: "invalid" };
  else if (title.length < 1 || title.length > 80) problem = { ok: false, field: "title", reason: "invalid" };
  else if (alt.length < 1 || alt.length > 200) problem = { ok: false, field: "alt", reason: "invalid" };
  else if (!PLACE_BY_SLUG.has(input.place)) problem = { ok: false, field: "place", reason: "invalid" };
  else if (input.takenOn && (!/^\d{4}-\d{2}-\d{2}$/.test(input.takenOn) || input.takenOn > today)) problem = { ok: false, field: "takenOn", reason: "invalid" };
  if (problem) {
    await discard();
    return problem;
  }

  const { data, error } = await supabase
    .from("photos")
    .insert({
      path: input.path,
      width: input.width,
      height: input.height,
      title,
      caption: caption || null,
      alt,
      place_slug: input.place,
      taken_on: input.takenOn || null,
    })
    .select("id")
    .single();

  if (error) {
    console.error("createPhoto:", error.message);
    await discard(); // 存不進去就把照片清掉，不留沒人用的檔案
    const missing = /could not find the table|does not exist/i.test(error.message) || ["42P01", "PGRST205"].includes(error.code);
    return { ok: false, reason: missing ? "needs-migration" : "failed" };
  }

  revalidatePath("/album");
  redirect(`/album/${data.id}`);
}

export async function deletePhoto(photoId: number) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const supabase = await createClient();

  const { data: photo } = await supabase.from("photos").select("author_id, path").eq("id", photoId).maybeSingle();
  if (!photo) redirect("/album");
  if (photo.author_id !== user.id && !can(user.role, "review")) redirect(`/album/${photoId}`);

  const { error } = await supabase.from("photos").delete().eq("id", photoId);
  if (error) {
    console.error("deletePhoto:", error.message);
    redirect(`/album/${photoId}`);
  }
  await supabase.storage.from(ALBUM_BUCKET).remove([photo.path]);
  revalidatePath("/album");
  redirect("/album");
}
