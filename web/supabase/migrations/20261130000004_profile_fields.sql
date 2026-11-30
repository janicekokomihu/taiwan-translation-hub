-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 4：個人檔案欄位＋頭像／封面圖片上傳
-- 前提：已執行 Migration 1（profiles 與角色）
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- ═══════════════════════════════════════════════════════════

-- ─────────── 1. 公開資料欄位 ───────────
alter table public.profiles
  add column bio         text check (bio is null or char_length(bio) <= 280),
  add column affiliation text check (affiliation is null or char_length(affiliation) <= 80),
  add column website     text check (website is null or (char_length(website) <= 200 and website ~ '^https?://')),
  -- 圖片只存「在我們儲存空間裡的路徑」（例如 <使用者id>/avatar-123.webp），不存任意網址
  -- 而且路徑的第一層資料夾必須是自己的 id：不能把別人的圖片設成自己的頭像
  add column avatar_path text check (avatar_path is null or (avatar_path ~ '^[0-9a-f-]{36}/[a-z0-9._-]{1,80}$' and split_part(avatar_path, '/', 1) = id::text)),
  add column cover_path  text check (cover_path  is null or (cover_path  ~ '^[0-9a-f-]{36}/[a-z0-9._-]{1,80}$' and split_part(cover_path,  '/', 1) = id::text));

-- 一般使用者可以修改這些「公開資料」欄位（但仍然不能改 role）
grant update (display_name, bio, affiliation, website, avatar_path, cover_path) on public.profiles to authenticated;

-- ─────────── 2. 圖片儲存空間（Storage bucket）───────────
-- public = true：任何人都能用網址看圖（頭像、封面本來就是公開的）
-- 單檔上限 2 MB，只接受 WebP／JPEG／PNG
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-media', 'profile-media', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

-- 規則：每個人只能在「自己的資料夾」（以自己的 id 命名）裡讀寫檔案
create policy "profile-media: users read own folder"
  on storage.objects for select to authenticated
  using (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "profile-media: users upload to own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "profile-media: users delete own files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'profile-media' and (storage.foldername(name))[1] = (select auth.uid())::text);
