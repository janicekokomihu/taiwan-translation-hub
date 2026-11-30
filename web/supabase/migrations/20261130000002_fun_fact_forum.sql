-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 2：Fun Fact 論壇＋For You 動態
-- 前提：已執行 Migration 1（profiles 與角色）
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- ═══════════════════════════════════════════════════════════

-- ─────────── 1. 類別（固定，只有審閱者以上能管理）───────────
create table public.categories (
  slug       text primary key check (slug ~ '^[a-z0-9-]{2,32}$'),  -- 網址用的代號，例如 everyday-life
  name_en    text not null check (char_length(name_en) between 1 and 40),
  name_zh    text not null check (char_length(name_zh) between 1 and 20),
  emoji      text not null default '✨' check (char_length(emoji) <= 8),
  sort       int  not null default 100,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "categories: anyone can read"
  on public.categories for select using (true);

-- enum 可以比大小：my_role() >= 'reviewer' 代表審閱者或領域顧問
create policy "categories: reviewers manage"
  on public.categories for all to authenticated
  using (public.my_role() >= 'reviewer')
  with check (public.my_role() >= 'reviewer');

-- 預設的 9 個分類（來自 README 的內容分類）
insert into public.categories (slug, name_en, name_zh, emoji, sort) values
  ('history',        'History & Memory',                '歷史與記憶', '🏯', 10),
  ('ethnicity-lang', 'Ethnicity & Language',            '族群與語言', '🗣️', 20),
  ('religion-folk',  'Religion & Folk Culture',         '宗教與民俗', '🏮', 30),
  ('lit-arts',       'Literature & Arts',               '文學與藝術', '🎨', 40),
  ('politics-intl',  'Politics & International Affairs','政治與國際', '🌏', 50),
  ('place-space',    'Place & Space',                   '地方與空間', '🗺️', 60),
  ('industry-tech',  'Industry & Technology',           '產業與科技', '💾', 70),
  ('nature-env',     'Nature & Environment',            '自然與環境', '🌿', 80),
  ('everyday-life',  'Everyday Life',                   '日常生活',   '🧋', 90);

-- ─────────── 2. Fun Fact 貼文 ───────────
create type public.fact_status as enum ('unverified', 'promoted');

create table public.fun_facts (
  id            bigint generated always as identity primary key,
  author_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category_slug text not null references public.categories (slug) on update cascade,
  title         text not null check (char_length(title) between 3 and 120),
  body          text not null check (char_length(body) between 1 and 2000),
  -- 自由標籤：最多 5 個，總長度有上限（防止有人塞超長標籤）
  tags          text[] not null default '{}' check (cardinality(tags) <= 5 and char_length(array_to_string(tags, '')) <= 120),
  status        public.fact_status not null default 'unverified',
  source_url    text check (source_url is null or source_url ~ '^https?://'),
  -- 配圖：只存「在我們儲存空間裡、作者自己資料夾內」的路徑，外加給螢幕閱讀器的文字描述（alt text）
  image_path    text check (image_path is null or (image_path ~ '^[0-9a-f-]{36}/[a-z0-9._-]{1,80}$' and split_part(image_path, '/', 1) = author_id::text)),
  image_alt     text check (image_alt is null or char_length(image_alt) <= 200),
  created_at    timestamptz not null default now()
);

-- 索引（index）：像書的目錄，讓「依時間排序」「依標籤／類別篩選」查得更快
create index fun_facts_created_idx  on public.fun_facts (created_at desc);
create index fun_facts_tags_idx     on public.fun_facts using gin (tags);
create index fun_facts_category_idx on public.fun_facts (category_slug);

alter table public.fun_facts enable row level security;

create policy "fun_facts: anyone can read"
  on public.fun_facts for select using (true);

create policy "fun_facts: logged-in users post as themselves"
  on public.fun_facts for insert to authenticated
  with check (author_id = (select auth.uid()));

create policy "fun_facts: authors edit own"
  on public.fun_facts for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "fun_facts: authors or reviewers delete"
  on public.fun_facts for delete to authenticated
  using (author_id = (select auth.uid()) or public.my_role() >= 'reviewer');

-- 欄位權限：一般使用者只能寫「內容」欄位；status、source_url 不能自己改（不能自己宣稱已查證）
revoke insert, update on public.fun_facts from anon, authenticated;
grant insert (category_slug, title, body, tags, image_path, image_alt) on public.fun_facts to authenticated;
grant update (category_slug, title, body, tags, image_path, image_alt) on public.fun_facts to authenticated;

-- 審閱者專用：附上出處，把 Fun Fact 標記為「已查證、可升級為知識卡」
create function public.promote_fun_fact(fact_id bigint, source text)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if public.my_role() is null or public.my_role() < 'reviewer' then
    raise exception 'Only reviewers can promote fun facts';
  end if;
  if source is null or source !~ '^https?://' then
    raise exception 'A source URL is required';
  end if;
  update public.fun_facts set status = 'promoted', source_url = source where id = fact_id;
end;
$$;

revoke execute on function public.promote_fun_fact(bigint, text) from public, anon;
grant execute on function public.promote_fun_fact(bigint, text) to authenticated;

-- ─────────── 3. 回覆 ───────────
create table public.replies (
  id          bigint generated always as identity primary key,
  fun_fact_id bigint not null references public.fun_facts (id) on delete cascade,
  author_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body        text not null check (char_length(body) between 1 and 1000),
  created_at  timestamptz not null default now()
);
create index replies_fact_idx on public.replies (fun_fact_id, created_at);

alter table public.replies enable row level security;

create policy "replies: anyone can read"
  on public.replies for select using (true);
create policy "replies: logged-in users reply as themselves"
  on public.replies for insert to authenticated
  with check (author_id = (select auth.uid()));
create policy "replies: authors or reviewers delete"
  on public.replies for delete to authenticated
  using (author_id = (select auth.uid()) or public.my_role() >= 'reviewer');

revoke insert, update on public.replies from anon, authenticated;
grant insert (fun_fact_id, body) on public.replies to authenticated;

-- ─────────── 4. 按讚（每人每篇最多一個）───────────
create table public.likes (
  fun_fact_id bigint not null references public.fun_facts (id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (fun_fact_id, user_id)
);

alter table public.likes enable row level security;

create policy "likes: anyone can read"
  on public.likes for select using (true);
create policy "likes: users like as themselves"
  on public.likes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "likes: users unlike own"
  on public.likes for delete to authenticated
  using (user_id = (select auth.uid()));

revoke insert, update on public.likes from anon, authenticated;
grant insert (fun_fact_id) on public.likes to authenticated;

-- ─────────── 5. 追蹤的類別（For You 的興趣設定，只有自己看得到）───────────
create table public.category_follows (
  user_id       uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category_slug text not null references public.categories (slug) on update cascade on delete cascade,
  primary key (user_id, category_slug)
);

alter table public.category_follows enable row level security;

create policy "follows: users see own"
  on public.category_follows for select to authenticated
  using (user_id = (select auth.uid()));
create policy "follows: users add own"
  on public.category_follows for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "follows: users remove own"
  on public.category_follows for delete to authenticated
  using (user_id = (select auth.uid()));

revoke insert, update on public.category_follows from anon, authenticated;
grant insert (category_slug) on public.category_follows to authenticated;

-- ─────────── 6. 貼文配圖的儲存空間 ───────────
-- 公開讀取；單檔上限 3 MB；只接受 WebP／JPEG／PNG
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('post-media', 'post-media', true, 3145728, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "post-media: users read own folder"
  on storage.objects for select to authenticated
  using (bucket_id = 'post-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "post-media: users upload to own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'post-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- 作者可刪自己的圖；審閱者刪除違規貼文時，也能一併刪掉它的圖
create policy "post-media: owners or reviewers delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'post-media' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.my_role() >= 'reviewer'));
