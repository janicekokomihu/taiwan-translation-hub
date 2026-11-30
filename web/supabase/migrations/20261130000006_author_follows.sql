-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 6：追蹤作者
-- 前提：已執行 Migration 1（profiles）
-- （追蹤「主題／類別」的 category_follows 已在 Migration 2 建立）
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- ═══════════════════════════════════════════════════════════

create table public.author_follows (
  follower_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  author_id   uuid not null references public.profiles (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, author_id),
  check (follower_id <> author_id)  -- 不能追蹤自己
);
create index author_follows_author_idx on public.author_follows (author_id);

alter table public.author_follows enable row level security;

-- 隱私：「誰追蹤了誰」只有追蹤者本人看得到；作者只看得到「人數」（見下方函式）
create policy "author_follows: users see own"
  on public.author_follows for select to authenticated
  using (follower_id = (select auth.uid()));

create policy "author_follows: users follow as themselves"
  on public.author_follows for insert to authenticated
  with check (follower_id = (select auth.uid()));

create policy "author_follows: users unfollow own"
  on public.author_follows for delete to authenticated
  using (follower_id = (select auth.uid()));

revoke insert, update on public.author_follows from anon, authenticated;
grant insert (author_id) on public.author_follows to authenticated;

-- 公開的「追蹤人數」：只回傳數字，不透露是哪些人
create function public.follower_count(author uuid)
returns integer
language sql
stable
security definer set search_path = ''
as $$
  select count(*)::int from public.author_follows where author_id = author;
$$;

grant execute on function public.follower_count(uuid) to anon, authenticated;
