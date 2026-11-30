import type { ReactNode } from "react";

/** 分頁最上方的標題區：貼紙小標、大標題、一句話說明，右上角可放一個大 emoji */
export default function PageIntro({
  eyebrow,
  title,
  lead,
  emoji,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead: ReactNode;
  emoji?: string;
  children?: ReactNode; // 標題下方可以放額外的東西，例如「未查證」徽章
}) {
  return (
    <div className="wrap hero small">
      {/* aria-hidden：純裝飾，螢幕閱讀器跳過 */}
      {emoji && <span className="hero-emoji" aria-hidden="true">{emoji}</span>}
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      {children}
    </div>
  );
}
