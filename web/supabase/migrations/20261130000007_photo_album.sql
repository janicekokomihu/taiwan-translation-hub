-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 7：臺灣風景相簿（社群攝影作品）
-- 前提：已執行 Migration 1（profiles 與角色）
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- ═══════════════════════════════════════════════════════════

create table public.photos (
  id         bigint generated always as identity primary key,
  author_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- 圖片只存「在我們儲存空間、作者自己資料夾內」的路徑
  path       text not null check (path ~ '^[0-9a-f-]{36}/[a-z0-9._-]{1,80}$' and split_part(path, '/', 1) = author_id::text),
  width      int  not null check (width between 200 and 4000),   -- 先存尺寸，排版時不會跳動
  height     int  not null check (height between 200 and 4000),
  title      text not null check (char_length(title) between 1 and 80),
  caption    text check (caption is null or char_length(caption) <= 600),
  alt        text not null check (char_length(alt) between 1 and 200),  -- 給螢幕閱讀器的描述
  place_slug text not null check (place_slug ~ '^[a-z-]{3,20}$'),       -- 22 個縣市之一（網站端再檢查一次）
  taken_on   date check (taken_on is null or taken_on <= current_date),
  created_at timestamptz not null default now()
);
create index photos_created_idx on public.photos (created_at desc);
create index photos_place_idx on public.photos (place_slug);

alter table public.photos enable row level security;

create policy "photos: anyone can view"
  on public.photos for select using (true);

create policy "photos: logged-in users share as themselves"
  on public.photos for insert to authenticated
  with check (author_id = (select auth.uid()));

create policy "photos: authors edit own"
  on public.photos for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "photos: authors or reviewers delete"
  on public.photos for delete to authenticated
  using (author_id = (select auth.uid()) or public.my_role() >= 'reviewer');

revoke insert, update on public.photos from anon, authenticated;
grant insert (path, width, height, title, caption, alt, place_slug, taken_on) on public.photos to authenticated;
grant update (title, caption, alt, place_slug, taken_on) on public.photos to authenticated;

-- ─────────── 相簿專用的儲存空間：比貼文配圖大（單檔 8 MB），攝影作品要清楚 ───────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('album', 'album', true, 8388608, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "album: users read own folder"
  on storage.objects for select to authenticated
  using (bucket_id = 'album' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "album: users upload to own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'album' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "album: owners or reviewers delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'album' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.my_role() >= 'reviewer'));
