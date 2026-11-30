import type { ReactNode } from "react";

/** 分頁最上方的標題區：小標、大標題、一句話說明 */
export default function PageIntro({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  lead: ReactNode;
  children?: ReactNode; // 標題下方可以放額外的東西，例如「未查證」徽章或按鈕
}) {
  return (
    <div className="page-intro">
      <span className="label">{eyebrow}</span>
      <h1 className="display-l">{title}</h1>
      <p className="lead">{lead}</p>
      {children}
    </div>
  );
}
