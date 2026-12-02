import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import T from "@/components/T";
import { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { listPhotos } from "@/lib/album";
import { ALBUM_BUCKET, publicImageUrl } from "@/lib/media";
import { PLACES, PLACE_BY_SLUG, shortEn } from "@/content/places";

export const metadata: Metadata = { title: "Album · 臺灣相簿" };

export default function AlbumPage(props: PageProps<"/album">) {
  return (
    <main className="album">
      <header className="wrap album-head">
        <span className="label"><T en="Discover · Album" zh="探索・相簿" /></span>
        <h1 className="display-xl"><T en="Taiwan, through everyone’s lens" zh="大家眼中的臺灣" /></h1>
        <p className="lead">
          <T en="Views of Taiwan, shared by the people who took them." zh="由拍下它們的人親自分享的臺灣風景。" />
        </p>
      </header>
      <Suspense fallback={<div className="wrap"><p className="muted"><T en="Loading photos…" zh="正在載入照片…" /></p></div>}>
        <Gallery searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Gallery({ searchParams }: { searchParams: PageProps<"/album">["searchParams"] }) {
  const sp = await searchParams;
  const place = typeof sp.place === "string" && PLACE_BY_SLUG.has(sp.place) ? sp.place : undefined;
  const [user, photos] = await Promise.all([getCurrentUser(), listPhotos({ place })]);
  const shareHref = user ? `/write?type=photo${place ? `&place=${place}` : ""}` : "/login";

  return (
    <>
      <div className="wrap album-toolbar">
        {/* 依縣市篩選：一排可以左右滑的膠囊 */}
        <nav className="chip-row" aria-label="Filter by place">
          <Link href="/album" className="cat-chip" aria-current={!place ? "page" : undefined}><T en="All of Taiwan" zh="全臺灣" /></Link>
          {PLACES.map((p) => (
            <Link key={p.slug} href={`/album?place=${p.slug}`} className="cat-chip" aria-current={place === p.slug ? "page" : undefined}>
              <T en={shortEn(p)} zh={p.zh} />
            </Link>
          ))}
        </nav>
        <Link className="pill dark" href={shareHref}><span aria-hidden="true">📷</span> <T en="Share a photo" zh="分享照片" /></Link>
      </div>

      {!photos.ok ? (
        <div className="wrap"><NeedsMigration /></div>
      ) : photos.data.length === 0 ? (
        <div className="wrap">
          <div className="empty album-empty">
            <p className="album-empty-icon" aria-hidden="true">📷</p>
            <p><b>{place ? <T en="No photos of {place} yet." zh="還沒有{place}的照片。" vars={{ place: [PLACE_BY_SLUG.get(place)!.en, PLACE_BY_SLUG.get(place)!.zh] }} /> : <T en="The album is waiting for its first photo." zh="相簿正在等待第一張照片。" />}</b></p>
            <p className="muted"><T en="Took a photo of Taiwan you love? Share it, credited to you." zh="拍過喜歡的臺灣風景嗎？分享出來，會署上你的名字。" /></p>
            <div className="cta"><Link className="pill dark" href={shareHref}><T en="Share the first photo" zh="分享第一張照片" /></Link></div>
          </div>
        </div>
      ) : (
        // 瀑布流：照片保留自己的比例，自動分配到各欄
        <div className="album-grid">
          {photos.data.map((ph, i) => {
            const pl = PLACE_BY_SLUG.get(ph.placeSlug);
            return (
              <Link key={ph.id} href={`/album/${ph.id}${place ? `?place=${place}` : ""}`} className="album-item">
                <Image
                  src={publicImageUrl(ph.path, ALBUM_BUCKET)!}
                  alt={ph.alt}
                  width={ph.width}
                  height={ph.height}
                  sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  priority={i < 3}
                />
                <span className="album-overlay">
                  <b>{ph.title}</b>
                  {pl && <span><span aria-hidden="true">📍</span> <T en={shortEn(pl)} zh={pl.zh} /></span>}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
