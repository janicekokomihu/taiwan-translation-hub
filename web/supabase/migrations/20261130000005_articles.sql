-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 5：專題文章（圖文貼文）＋按讚＋留言
-- 前提：已執行 Migration 1（角色）與 Migration 2（類別、post-media 圖片空間）
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- ═══════════════════════════════════════════════════════════

-- ─────────── 1. 文章 ───────────
create table public.articles (
  id            bigint generated always as identity primary key,
  author_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  category_slug text not null references public.categories (slug) on update cascade,
  title         text not null check (char_length(title) between 5 and 160),
  stance        text not null check (char_length(stance) between 5 and 280),   -- 立場聲明（要透明）
  body          text not null check (char_length(body) between 1 and 20000),
  tags          text[] not null default '{}' check (cardinality(tags) <= 5 and char_length(array_to_string(tags, '')) <= 120),
  -- 出處（須有據）：至少 1 個、最多 10 個網址
  --（每個都要以 http(s):// 開頭；總長度有上限）
  sources       text[] not null check (
                  cardinality(sources) between 1 and 10
                  and char_length(array_to_string(sources, ' ')) <= 5000
                  and array_to_string(sources, ' ') !~ '(^| )(?!https?://)'
                ),
  created_at    timestamptz not null default now()
);
create index articles_created_idx on public.articles (created_at desc);
create index articles_category_idx on public.articles (category_slug);

alter table public.articles enable row level security;

create policy "articles: anyone can read"
  on public.articles for select using (true);

-- 只有「主筆」以上可以發表（角色階梯：author、reviewer、advisor）
create policy "articles: authors publish as themselves"
  on public.articles for insert to authenticated
  with check (author_id = (select auth.uid()) and public.my_role() >= 'author');

create policy "articles: authors edit own"
  on public.articles for update to authenticated
  using (author_id = (select auth.uid()))
  with check (author_id = (select auth.uid()));

create policy "articles: authors or reviewers delete"
  on public.articles for delete to authenticated
  using (author_id = (select auth.uid()) or public.my_role() >= 'reviewer');

revoke insert, update on public.articles from anon, authenticated;
grant insert (category_slug, title, stance, body, tags, sources) on public.articles to authenticated;
grant update (category_slug, title, stance, body, tags, sources) on public.articles to authenticated;

-- ─────────── 2. 文章圖片（最多 6 張，有順序）───────────
create table public.article_images (
  article_id bigint not null references public.articles (id) on delete cascade,
  position   smallint not null check (position between 0 and 5),
  path       text not null check (path ~ '^[0-9a-f-]{36}/[a-z0-9._-]{1,80}$'),
  alt        text not null check (char_length(alt) between 1 and 200),  -- 給螢幕閱讀器的圖片描述
  primary key (article_id, position)
);

alter table public.article_images enable row level security;

create policy "article_images: anyone can read"
  on public.article_images for select using (true);

-- 只能幫「自己的文章」加圖，而且圖片必須在自己的資料夾裡
create policy "article_images: authors add to own articles"
  on public.article_images for insert to authenticated
  with check (
    split_part(path, '/', 1) = (select auth.uid())::text
    and exists (select 1 from public.articles a where a.id = article_id and a.author_id = (select auth.uid()))
  );

create policy "article_images: authors or reviewers delete"
  on public.article_images for delete to authenticated
  using (
    public.my_role() >= 'reviewer'
    or exists (select 1 from public.articles a where a.id = article_id and a.author_id = (select auth.uid()))
  );

revoke insert, update on public.article_images from anon, authenticated;
grant insert (article_id, position, path, alt) on public.article_images to authenticated;

-- ─────────── 3. 按讚 ───────────
create table public.article_likes (
  article_id bigint not null references public.articles (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (article_id, user_id)
);

alter table public.article_likes enable row level security;
create policy "article_likes: anyone can read" on public.article_likes for select using (true);
create policy "article_likes: users like as themselves" on public.article_likes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "article_likes: users unlike own" on public.article_likes for delete to authenticated
  using (user_id = (select auth.uid()));
revoke insert, update on public.article_likes from anon, authenticated;
grant insert (article_id) on public.article_likes to authenticated;

-- ─────────── 4. 留言（任何登入的人都能留言）───────────
create table public.article_comments (
  id         bigint generated always as identity primary key,
  article_id bigint not null references public.articles (id) on delete cascade,
  author_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index article_comments_idx on public.article_comments (article_id, created_at);

alter table public.article_comments enable row level security;
create policy "article_comments: anyone can read" on public.article_comments for select using (true);
create policy "article_comments: users comment as themselves" on public.article_comments for insert to authenticated
  with check (author_id = (select auth.uid()));
create policy "article_comments: authors or reviewers delete" on public.article_comments for delete to authenticated
  using (author_id = (select auth.uid()) or public.my_role() >= 'reviewer');
revoke insert, update on public.article_comments from anon, authenticated;
grant insert (article_id, body) on public.article_comments to authenticated;
