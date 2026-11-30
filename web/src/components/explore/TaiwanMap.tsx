import Link from "next/link";
import { INSETS, MAIN_SHAPES, MAP_H, MAP_W, type MapShape } from "@/lib/taiwan-map";
import { PLACE_BY_ID } from "@/content/places";

/** 依內容數量分 4 級深淺：0 篇、1 篇、2–4 篇、5 篇以上 */
function level(n: number) {
  return n === 0 ? 0 : n === 1 ? 1 : n < 5 ? 2 : 3;
}

/**
 * 可以點的臺灣地圖。每個縣市都是一個連結（/explore?place=…），
 * 所以不需要額外的 JavaScript，鍵盤也能用 Tab 逐一選到，網址還能直接分享。
 */
export default function TaiwanMap({ selectedId, counts }: { selectedId: string | null; counts: Map<string, number> }) {
  const shape = (s: MapShape) => {
    const place = PLACE_BY_ID.get(s.id);
    if (!place) return null;
    const n = counts.get(s.id) ?? 0;
    const label = `${place.zh} ${place.en}${n ? ` · ${n}` : ""}`;
    return (
      <Link
        key={s.id}
        href={`/explore?place=${place.slug}`}
        scroll={false} // 換縣市時不要跳回頁面頂端
        aria-label={label}
        aria-current={selectedId === s.id ? "true" : undefined}
        className={`county lv${level(n)}`}
      >
        <title>{label}</title>
        <path d={s.d} />
      </Link>
    );
  };

  return (
    <svg className="taiwan-map" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="group" aria-label="Map of Taiwan · 臺灣地圖">
      {/* 金門、馬祖：左上角的小框 */}
      {INSETS.map((box) => (
        <g key={box.id} className="inset">
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={12} className="inset-frame" />
          <text x={box.x + 10} y={box.y + box.h - 10} className="inset-label">
            {box.id === "W" ? "金門 Kinmen" : "馬祖 Matsu"}
          </text>
          {shape(box.shape)}
        </g>
      ))}
      {MAIN_SHAPES.map(shape)}
    </svg>
  );
}
