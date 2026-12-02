-- ═══════════════════════════════════════════════════════════
-- 臺灣轉譯站 · Migration 9：明確授予資料表權限（GRANT）
-- 前提：已執行 Migration 1–8
-- 在 Supabase 後台 → SQL Editor 貼上整份並按 Run（只需執行一次；重複執行也沒關係）
--
-- 為什麼需要這個檔案？
--   舊的 Supabase 專案會「自動」讓網站（anon = 沒登入的訪客、authenticated = 已登入的使用者）
--   讀取與刪除新建立的資料表；較新的專案不再自動給，所以要自己寫清楚。
--   這也是比較好的做法（best practice）：權限一目了然，不靠預設值。
--
-- 兩層保護：
--   1. GRANT（這個檔案）：決定「能不能碰這張表、這個欄位」
--   2. RLS 規則（Migration 1–8 的 create policy）：決定「能碰哪幾筆資料」
--   例如 delete 權限給了所有已登入的人，但 RLS 規則仍只允許刪除自己的貼文。
-- ═══════════════════════════════════════════════════════════

grant usage on schema public to anon, authenticated;

-- ─────────── 讀取：公開內容，訪客與登入者都能看 ───────────
grant select on
  public.profiles,
  public.categories,
  public.fun_facts, public.replies, public.likes,
  public.articles, public.article_images, public.article_likes, public.article_comments,
  public.photos,
  public.wishes, public.wish_votes
to anon, authenticated;

-- 「我追蹤了誰」只有登入者能讀（RLS 再限制成只看得到自己的）
grant select on public.category_follows, public.author_follows to authenticated;
-- 電子報名單：刻意不給 select，網站上沒有人讀得到

-- ─────────── 刪除：RLS 規則決定誰能刪哪一筆（通常是作者本人或審閱者）───────────
grant delete on
  public.fun_facts, public.replies, public.likes, public.category_follows,
  public.articles, public.article_images, public.article_likes, public.article_comments,
  public.author_follows,
  public.photos,
  public.wishes, public.wish_votes
to authenticated;

-- ─────────── 類別：審閱者以上可以新增、修改、刪除（RLS 規則檢查角色）───────────
grant insert, update, delete on public.categories to authenticated;

-- ─────────── 自動編號（identity）用到的序列 ───────────
grant usage, select on all sequences in schema public to authenticated;

-- ─────────── 函式：RLS 規則裡會呼叫 my_role()，所以登入者與訪客都要能執行 ───────────
grant execute on function public.my_role() to anon, authenticated;
