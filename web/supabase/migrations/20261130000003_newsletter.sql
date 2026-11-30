-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 3：電子報訂閱
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次）
-- 訂閱名單只有你能在後台 Table Editor 看到，網站上任何人都讀不到。
-- ═══════════════════════════════════════════════════════════

create table public.newsletter_subscribers (
  id         bigint generated always as identity primary key,
  email      text not null unique
             check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

-- 任何人（包含沒登入的訪客）都能「新增」自己的 Email
create policy "newsletter: anyone can subscribe"
  on public.newsletter_subscribers for insert
  to anon, authenticated
  with check (true);

-- 刻意「不」建立 select／update／delete 規則：網站上沒有人能讀取、修改或刪除名單

-- 欄位權限：只能寫入 email 欄位，其他一律不行
revoke all on public.newsletter_subscribers from anon, authenticated;
grant insert (email) on public.newsletter_subscribers to anon, authenticated;
