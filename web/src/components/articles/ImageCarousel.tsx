"use client"; // 需要知道「現在滑到第幾張」

import { useRef, useState } from "react";
import Image from "next/image";
import T from "@/components/T";

/**
 * 圖片輪播：左右滑動、一次吸附一張（CSS scroll snap），
 * 加上左右箭頭（滑鼠、鍵盤可用）與底下的小圓點（顯示第幾張）。
 */
export default function ImageCarousel({ images, priority = false, sizes }: {
  images: { url: string; alt: string }[];
  priority?: boolean;
  sizes: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = images.length > 1;

  function go(to: number) {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(images.length - 1, to));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="carousel">
      <div
        ref={track}
        className="carousel-track"
        // 捲動時算出目前停在第幾張
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        tabIndex={many ? 0 : undefined}
        aria-label={many ? `Photos, ${images.length} total` : undefined}
      >
        {images.map((img, i) => (
          <div className="carousel-slide" key={img.url} aria-roledescription={many ? "slide" : undefined}>
            <Image src={img.url} alt={img.alt} fill sizes={sizes} priority={priority && i === 0} />
          </div>
        ))}
      </div>
      {many && (
        <>
          <button type="button" className="carousel-btn prev" onClick={() => go(index - 1)} disabled={index === 0}>
            <span aria-hidden="true">‹</span><span className="sr-only"><T en="Previous photo" zh="上一張" /></span>
          </button>
          <button type="button" className="carousel-btn next" onClick={() => go(index + 1)} disabled={index === images.length - 1}>
            <span aria-hidden="true">›</span><span className="sr-only"><T en="Next photo" zh="下一張" /></span>
          </button>
          <div className="carousel-dots" aria-hidden="true">
            {images.map((img, i) => <span key={img.url} className={i === index ? "on" : undefined} />)}
          </div>
          <span className="carousel-count" aria-live="polite">{index + 1}/{images.length}</span>
        </>
      )}
    </div>
  );
}
