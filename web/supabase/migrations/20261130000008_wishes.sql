-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 8：「我想知道」許願區
-- 讀者提出好奇的問題 → 大家按「我也想知道」→ 主筆認領 → 寫成專題後標記為已解答
-- 前提：已執行 Migration 1、2、5（角色、類別、文章）
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- ═══════════════════════════════════════════════════════════

create type public.wish_status as enum ('open', 'claimed', 'answered');

create table public.wishes (
  id            bigint generated always as identity primary key,
  author_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  question      text not null check (char_length(question) between 5 and 140),
  details       text check (details is null or char_length(details) <= 1000),
  category_slug text references public.categories (slug) on update cascade on delete set null,
  status        public.wish_status not null default 'open',
  claimed_by    uuid references public.profiles (id) on delete set null,  -- 誰認領了（撰寫中）
  claimed_at    timestamptz,
  article_id    bigint references public.articles (id) on delete set null, -- 解答這個願望的文章
  created_at    timestamptz not null default now()
);
create index wishes_created_idx on public.wishes (created_at desc);

alter table public.wishes enable row level security;

create policy "wishes: anyone can read"
  on public.wishes for select using (true);

create policy "wishes: logged-in users ask as themselves"
  on public.wishes for insert to authenticated
  with check (author_id = (select auth.uid()));

-- 提問者可以刪除「還沒被認領」的願望；審閱者可以刪除任何願望
create policy "wishes: askers (while open) or reviewers delete"
  on public.wishes for delete to authenticated
  using ((author_id = (select auth.uid()) and status = 'open') or public.my_role() >= 'reviewer');

-- 一般使用者只能新增問題內容；狀態、認領人、對應文章只能透過下面的函式改（函式會檢查權限）
revoke insert, update on public.wishes from anon, authenticated;
grant insert (question, details, category_slug) on public.wishes to authenticated;

-- ─────────── 「我也想知道」投票 ───────────
create table public.wish_votes (
  wish_id    bigint not null references public.wishes (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (wish_id, user_id)
);

alter table public.wish_votes enable row level security;
create policy "wish_votes: anyone can read" on public.wish_votes for select using (true);
create policy "wish_votes: users vote as themselves" on public.wish_votes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "wish_votes: users remove own vote" on public.wish_votes for delete to authenticated
  using (user_id = (select auth.uid()));
revoke insert, update on public.wish_votes from anon, authenticated;
grant insert (wish_id) on public.wish_votes to authenticated;

-- ─────────── 認領／放棄／解答：用函式控管，避免有人亂改狀態 ───────────

-- 認領：只有主筆以上、而且願望還是「開放」狀態
create function public.claim_wish(wid bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.my_role() is null or public.my_role() < 'author' then
    raise exception 'Only lead authors can claim wishes';
  end if;
  update public.wishes
     set status = 'claimed', claimed_by = (select auth.uid()), claimed_at = now()
   where id = wid and status = 'open';
  if not found then raise exception 'This wish is not open'; end if;
end;
$$;

-- 放棄認領：認領人本人或審閱者
create function public.unclaim_wish(wid bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.wishes
     set status = 'open', claimed_by = null, claimed_at = null
   where id = wid and status = 'claimed'
     and (claimed_by = (select auth.uid()) or public.my_role() >= 'reviewer');
  if not found then raise exception 'Not allowed'; end if;
end;
$$;

-- 解答：文章作者把自己的文章連到願望（願望必須是開放的，或由自己認領）
create function public.answer_wish(wid bigint, aid bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.articles a where a.id = aid and a.author_id = (select auth.uid())) then
    raise exception 'You can only answer with your own article';
  end if;
  update public.wishes
     set status = 'answered', article_id = aid,
         claimed_by = coalesce(claimed_by, (select auth.uid()))
   where id = wid and status in ('open', 'claimed')
     and (claimed_by is null or claimed_by = (select auth.uid()));
  if not found then raise exception 'This wish cannot be answered by you'; end if;
end;
$$;

revoke execute on function public.claim_wish(bigint), public.unclaim_wish(bigint), public.answer_wish(bigint, bigint) from public, anon;
grant execute on function public.claim_wish(bigint), public.unclaim_wish(bigint), public.answer_wish(bigint, bigint) to authenticated;
