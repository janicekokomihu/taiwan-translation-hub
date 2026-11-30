-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 1：使用者資料表與角色
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- ═══════════════════════════════════════════════════════════

-- 1. 角色種類（enum：只能是這五種值之一）
--    宣告的順序就是「階梯」：reader < editor < author < reviewer < advisor
create type public.user_role as enum (
  'reader',    -- 讀者：預設，可發 Fun Fact、回覆
  'editor',    -- 編者：可編輯知識卡
  'author',    -- 主筆：可撰寫署名專題
  'reviewer',  -- 審閱者：可審閱、刊出、把 Fun Fact 升級成知識卡、管理論壇類別
  'advisor'    -- 領域顧問：以上全部，並可指派角色
);

-- 2. 使用者公開資料表：每位使用者一列，id 對應 Supabase 內建的 auth.users
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 40),
  role         public.user_role not null default 'reader',
  created_at   timestamptz not null default now()
);

-- 3. 開啟 Row Level Security：之後每個讀寫請求都要通過下面的規則
alter table public.profiles enable row level security;

-- 所有人都能讀（專題署名、論壇作者名稱是公開的）
create policy "profiles: anyone can read"
  on public.profiles for select
  using (true);

-- 只能修改「自己的」那一列
create policy "profiles: users update own row"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- 4. 欄位權限：一般使用者「只能改顯示名稱」，不能改自己的角色（防止自己升級成顧問）
--    也不能自己新增或刪除資料列（新增由下面的 trigger 自動處理）
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (display_name) on public.profiles to authenticated;

-- 5. Trigger：有人第一次登入（auth.users 新增一列）時，自動幫他建立 profile
--    security definer：以資料表擁有者的權限執行，才能繞過上面的限制寫入
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);  -- 顯示名稱留空，不從 Email 推測（保護隱私）
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. 補上「已經登入過的人」的 profile（例如你測試登入時建立的帳號）
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- 7. 小工具函式：查「目前登入者」的角色。之後論壇的權限規則會用到
create function public.my_role()
returns public.user_role
language sql
stable
security definer set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;
