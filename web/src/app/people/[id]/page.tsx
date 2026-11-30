import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import T from "@/components/T";
import ProfileCard from "@/components/ProfileCard";
import { getProfile } from "@/lib/auth";
import { publicImageUrl } from "@/lib/media";

export const metadata: Metadata = { title: "Member · 成員" };

// [id] 是「動態路由」：/people/任何id 都由這個檔案處理，id 從網址取得
export default function PersonPage(props: PageProps<"/people/[id]">) {
  return (
    <main className="wrap person">
      <Suspense fallback={<p className="muted" style={{ padding: "72px 0" }}><T en="Loading…" zh="載入中…" /></p>}>
        <Person params={props.params} />
      </Suspense>
    </main>
  );
}

async function Person({ params }: { params: PageProps<"/people/[id]">["params"] }) {
  const { id } = await params;
  // 不是合法的 id 格式就直接顯示「找不到」，不必去查資料庫
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const profile = await getProfile(id);
  if (!profile) notFound();

  return (
    <>
      <ProfileCard
        large
        profile={{
          displayName: profile.displayName,
          role: profile.role,
          bio: profile.bio,
          affiliation: profile.affiliation,
          website: profile.website,
          avatarUrl: publicImageUrl(profile.avatarPath),
          coverUrl: publicImageUrl(profile.coverPath),
        }}
      />
      <section aria-labelledby="contrib-title">
        <h2 id="contrib-title"><T en="Contributions" zh="貢獻" /></h2>
        <div className="empty">
          <p><T en="Articles, knowledge cards, and fun facts by this member will appear here." zh="這位成員寫的專題、知識卡與 Fun Fact 會列在這裡。" /></p>
        </div>
      </section>
    </>
  );
}
