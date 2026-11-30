import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import T from "@/components/T";
import Markdown from "@/components/Markdown";
import { Avatar } from "@/components/ProfileCard";
import DeleteButton from "@/components/forum/DeleteButton";
import { NeedsMigration } from "@/components/forum/FactCard";
import { getCurrentUser } from "@/lib/auth";
import { getPhoto } from "@/lib/album";
import { can } from "@/lib/roles";
import { ALBUM_BUCKET, publicImageUrl } from "@/lib/media";
import { PLACE_BY_SLUG, shortEn } from "@/content/places";
import { deletePhoto } from "../actions";
import KeyNav from "./KeyNav";

export const metadata: Metadata = { title: "Photo · 相簿" };

export default function PhotoPage(props: PageProps<"/album/[id]">) {
  return (
    <main className="viewer">
      <Suspense fallback={<div className="viewer-stage" />}>
        <Viewer params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}

async function Viewer({ params, searchParams }: {
  params: PageProps<"/album/[id]">["params"];
  searchParams: PageProps<"/album/[id]">["searchParams"];
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const photoId = Number(id);
  if (!Number.isSafeInteger(photoId) || photoId < 1) notFound();
  const place = typeof sp.place === "string" && PLACE_BY_SLUG.has(sp.place) ? sp.place : undefined;

  const [user, result] = await Promise.all([getCurrentUser(), getPhoto(photoId, place)]);
  if (!result.ok) return <div className="wrap"><NeedsMigration /></div>;
  if (!result.data) notFound();

  const { photo, newer, older } = result.data;
  const q = place ? `?place=${place}` : "";
  const prevHref = newer ? `/album/${newer}${q}` : null;
  const nextHref = older ? `/album/${older}${q}` : null;
  const backHref = `/album${q}`;
  const pl = PLACE_BY_SLUG.get(photo.placeSlug);
  const canDelete = !!user && (photo.author?.id === user.id || can(user.role, "review"));
  const dateText = photo.takenOn
    ? new Date(photo.takenOn + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null;
  const dateZh = photo.takenOn ? photo.takenOn.replace(/^(\d{4})-(\d{2})-(\d{2})$/, (_, y, m, d) => `${y} 年 ${+m} 月 ${+d} 日`) : null;

  return (
    <>
      <KeyNav prev={prevHref} next={nextHref} back={backHref} />

      {/* 照片舞台：黑底、照片完整顯示（contain），不裁切 */}
      <div className="viewer-stage">
        <Link href={backHref} className="viewer-close"><span aria-hidden="true">✕</span><span className="sr-only"><T en="Back to album" zh="回到相簿" /></span></Link>
        <Image src={publicImageUrl(photo.path, ALBUM_BUCKET)!} alt={photo.alt} fill priority sizes="100vw" className="viewer-img" />
        {prevHref && (
          <Link href={prevHref} scroll={false} className="viewer-nav prev"><span aria-hidden="true">‹</span><span className="sr-only"><T en="Previous photo" zh="上一張" /></span></Link>
        )}
        {nextHref && (
          <Link href={nextHref} scroll={false} className="viewer-nav next"><span aria-hidden="true">›</span><span className="sr-only"><T en="Next photo" zh="下一張" /></span></Link>
        )}
      </div>

      {/* 照片資訊 */}
      <div className="wrap viewer-info">
        <div className="viewer-main">
          <h1>{photo.title}</h1>
          {photo.caption && <div className="viewer-caption"><Markdown compact>{photo.caption}</Markdown></div>}
        </div>
        <dl className="viewer-meta">
          {pl && (
            <div>
              <dt><T en="Place" zh="地點" /></dt>
              <dd><Link href={`/explore?place=${pl.slug}`}>📍 <T en={shortEn(pl)} zh={pl.zh} /></Link></dd>
            </div>
          )}
          <div>
            <dt><T en="Photographer" zh="攝影" /></dt>
            <dd className="viewer-author">
              <Avatar name={photo.author?.name ?? null} url={publicImageUrl(photo.author?.avatarPath)} size={28} />
              {photo.author ? <Link href={`/people/${photo.author.id}`}>{photo.author.name || <T en="Unnamed member" zh="未命名成員" />}</Link> : <T en="Former member" zh="已離開的成員" />}
            </dd>
          </div>
          {dateText && (
            <div>
              <dt><T en="Taken" zh="拍攝日期" /></dt>
              <dd><T en={dateText} zh={dateZh!} /></dd>
            </div>
          )}
          <div>
            <dt><T en="License" zh="授權" /></dt>
            <dd><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></dd>
          </div>
        </dl>
        <div className="viewer-actions">
          <span className="fine"><T en="Tip: use ← → to browse, Esc to go back." zh="小技巧：用 ← → 切換，Esc 回到相簿。" /></span>
          {canDelete && <DeleteButton action={deletePhoto.bind(null, photo.id)} />}
        </div>
      </div>
    </>
  );
}
