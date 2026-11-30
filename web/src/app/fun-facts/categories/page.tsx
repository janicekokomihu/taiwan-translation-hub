import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/forum";
import { can } from "@/lib/roles";
import CategoryForm from "./CategoryForm";

export const metadata: Metadata = { title: "Manage categories · 管理類別" };

export default function CategoriesPage() {
  return (
    <main>
      <PageIntro
        eyebrow={<T en="Reviewers only" zh="審閱者專用" />}
        title={<T en="Forum categories" zh="論壇類別" />}
        lead={<T en="Categories keep the forum tidy. Add one only when no existing category fits; tags cover the rest." zh="類別讓論壇保持整齊。只有在現有類別都不適合時才新增；其餘交給標籤。" />}
      />
      <Suspense fallback={<div className="wrap"><p className="muted"><T en="Loading…" zh="載入中…" /></p></div>}>
        <Manage />
      </Suspense>
    </main>
  );
}

async function Manage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // 畫面上先擋；真正的把關在資料庫（RLS 只允許審閱者以上新增）
  if (!can(user.role, "manageCategories")) redirect("/fun-facts");

  const cats = await getCategories();
  if (!cats.ok) return <div className="wrap"><NeedsMigration /></div>;

  return (
    <div className="wrap bento">
      <div className="tile cat-list-tile">
        <span className="label"><T en={`${cats.data.length} categories`} zh={`共 ${cats.data.length} 個類別`} /></span>
        <ul className="cat-list">
          {cats.data.map((c) => (
            <li key={c.slug}>
              <Link href={`/fun-facts?category=${c.slug}`}>
                <span aria-hidden="true">{c.emoji}</span>
                <span><T en={c.en} zh={c.zh} /></span>
                <code>{c.slug}</code>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="tile cat-form-tile">
        <h2><T en="Add a category" zh="新增類別" /></h2>
        <CategoryForm />
      </div>
    </div>
  );
}
