-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 10：管理員角色＋「申請成為主筆」＋在網頁上指派角色
-- 前提：已執行 Migration 1–9
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
--
-- 角色階梯：reader < editor < author < reviewer < advisor < admin
--   管理員（admin）：網站營運者，可以指派任何角色
--   領域顧問（advisor）：可以審核主筆申請、指派「審閱者」以下的角色
-- ═══════════════════════════════════════════════════════════

-- 1. 新增「管理員」角色，排在領域顧問之後（階梯最上層）
alter type public.user_role add value if not exists 'admin' after 'advisor';
-- 注意：新加的 enum 值要等這整份 SQL 執行完才能「直接」使用，
-- 所以下面的規則只寫 >= 'advisor'（管理員排在後面，自然也包含在內），
-- 'admin' 只出現在函式內容裡（函式是之後被呼叫時才執行）。

-- 2. 主筆申請
create type public.application_status as enum ('pending', 'approved', 'declined');

create table public.writer_applications (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  topics      text not null check (char_length(topics) between 10 and 500),      -- 想寫哪些主題
  background  text not null check (char_length(background) between 10 and 1500), -- 相關背景、經驗或專長
  sample_url  text check (sample_url is null or (char_length(sample_url) <= 500 and sample_url ~ '^https?://')), -- 作品連結（選填）
  sample_text text check (sample_text is null or char_length(sample_text) <= 3000), -- 直接貼一段作品（選填）
  status      public.application_status not null default 'pending',
  reviewer_id uuid references public.profiles (id) on delete set null,
  review_note text check (review_note is null or char_length(review_note) <= 1000), -- 審核回覆（申請人看得到）
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz
);
-- 每個人同時只能有一份「審核中」的申請
create unique index writer_applications_one_pending on public.writer_applications (user_id) where status = 'pending';
create index writer_applications_status_idx on public.writer_applications (status, created_at desc);

alter table public.writer_applications enable row level security;

-- 申請人看得到自己的申請；審閱者以上看得到全部
create policy "writer_applications: own or reviewers read"
  on public.writer_applications for select to authenticated
  using (user_id = (select auth.uid()) or public.my_role() >= 'reviewer');

-- 還不是主筆的人，才能以自己的名義申請
create policy "writer_applications: non-authors apply as themselves"
  on public.writer_applications for insert to authenticated
  with check (user_id = (select auth.uid()) and public.my_role() < 'author');

-- 申請人可以撤回「審核中」的申請
create policy "writer_applications: withdraw own pending"
  on public.writer_applications for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'pending');

revoke all on public.writer_applications from anon, authenticated;
grant select, delete on public.writer_applications to authenticated;
grant insert (topics, background, sample_url, sample_text) on public.writer_applications to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 3. 審核申請：領域顧問、管理員才能核准或婉拒；核准後自動升為主筆
create function public.review_writer_application(app_id bigint, approve boolean, note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  applicant uuid;
begin
  if public.my_role() is null or public.my_role() < 'advisor' then
    raise exception 'Only subject advisors and administrators can review applications';
  end if;
  update public.writer_applications
     set status = case when approve then 'approved'::public.application_status else 'declined'::public.application_status end,
         reviewer_id = (select auth.uid()),
         review_note = nullif(trim(note), ''),
         reviewed_at = now()
   where id = app_id and status = 'pending'
  returning user_id into applicant;
  if applicant is null then raise exception 'This application is not pending'; end if;
  -- 核准：升為主筆（已經是更高角色的不變）
  if approve then
    update public.profiles set role = 'author' where id = applicant and role < 'author';
  end if;
end;
$$;

-- 4. 指派角色：在網頁上改別人的角色，不必進 Supabase 後台
--    · 不能改自己的角色（避免不小心把自己降級、鎖在門外）
--    · 領域顧問：只能指派「審閱者」以下，也不能更動其他顧問或管理員
--    · 管理員：可以指派任何角色
create function public.set_member_role(target uuid, new_role public.user_role)
returns void language plpgsql security definer set search_path = '' as $$
declare
  me public.user_role := public.my_role();
  current_role_of_target public.user_role;
begin
  if target = (select auth.uid()) then
    raise exception 'You cannot change your own role';
  end if;
  select role into current_role_of_target from public.profiles where id = target;
  if current_role_of_target is null then raise exception 'Member not found'; end if;

  if me = 'admin' then
    null; -- 管理員可以指派任何角色
  elsif me = 'advisor' then
    if new_role >= 'advisor' or current_role_of_target >= 'advisor' then
      raise exception 'Subject advisors can only assign roles up to reviewer';
    end if;
  else
    raise exception 'Only subject advisors and administrators can assign roles';
  end if;

  update public.profiles set role = new_role where id = target;
end;
$$;

revoke execute on function public.review_writer_application(bigint, boolean, text), public.set_member_role(uuid, public.user_role) from public, anon;
grant execute on function public.review_writer_application(bigint, boolean, text), public.set_member_role(uuid, public.user_role) to authenticated;
