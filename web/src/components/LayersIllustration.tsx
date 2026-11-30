/** 插圖：三片疊起的平面＝三層知識。顏色跟著主題（用 CSS 變數），純裝飾 */
export default function LayersIllustration() {
  // 一片菱形平面的四個角（等角投影的視角）
  const plane = "M200 0 L400 100 L200 200 L0 100 Z";
  return (
    <svg className="layers-art" viewBox="0 0 400 420" role="img" aria-hidden="true" focusable="false">
      <g transform="translate(0 220)">
        <path d={plane} className="plane p3" />
      </g>
      <g transform="translate(0 110)">
        <path d={plane} className="plane p2" />
      </g>
      <g transform="translate(0 0)">
        <path d={plane} className="plane p1" />
      </g>
      {/* 連接三層的虛線：代表「升級」與「引用」的關係 */}
      <path d="M200 200 V310 M200 310 V420" className="link" />
      <circle cx="200" cy="100" r="5" className="node" />
      <circle cx="200" cy="210" r="5" className="node" />
      <circle cx="200" cy="320" r="5" className="node" />
    </svg>
  );
}
