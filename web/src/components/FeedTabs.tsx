import Link from "next/link";
import T from "./T";

/** 動態頁上方的分頁：為你推薦｜追蹤中（像短影音 App 的上方切換） */
export default function FeedTabs({ current }: { current: "for-you" | "following" }) {
  return (
    <nav className="feed-tabs" aria-label="Feeds">
      <Link href="/for-you" aria-current={current === "for-you" ? "page" : undefined}>
        <span aria-hidden="true">✦</span> <T en="For You" zh="為你推薦" />
      </Link>
      <Link href="/following" aria-current={current === "following" ? "page" : undefined}>
        <T en="Following" zh="追蹤中" />
      </Link>
    </nav>
  );
}
