import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import T from "@/components/T";
import PageIntro from "@/components/PageIntro";
import { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/forum";
import NewFactForm from "./NewFactForm";

export const metadata: Metadata = { title: "New fun fact · 分享 Fun Fact" };

export default function NewFactPage() {
  return (
    <main>
      <PageIntro
        eyebrow={<T en="New post" zh="新貼文" />}
        title={<T en="Share a fun fact" zh="分享一則 Fun Fact" />}
        lead={<T en="No source needed. It will be labeled unverified until someone finds one." zh="不需要出處；在有人找到出處之前，會標示為「未查證」。" />}
      />
      <Suspense fallback={<div className="wrap"><p className="muted"><T en="Loading…" zh="載入中…" /></p></div>}>
        <FormGate />
      </Suspense>
    </main>
  );
}

async function FormGate() {
  const user = await getCurrentUser();
  if (!user) redirect("/login"); // 只有登入的人能發文

  const cats = await getCategories();
  if (!cats.ok) return <div className="wrap"><NeedsMigration /></div>;

  return (
    <div className="wrap">
      <NewFactForm userId={user.id} categories={cats.data} />
    </div>
  );
}
