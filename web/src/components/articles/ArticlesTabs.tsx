import Link from "next/link";
import T from "@/components/T";

/** 專題文章區的分頁：專題文章｜我想知道 */
export default function ArticlesTabs({ current }: { current: "articles" | "wishes" }) {
  return (
    <nav className="feed-tabs" aria-label="Articles sections">
      <Link href="/articles" aria-current={current === "articles" ? "page" : undefined}>
        <span aria-hidden="true">📝</span> <T en="Articles" zh="專題文章" />
      </Link>
      <Link href="/wishes" aria-current={current === "wishes" ? "page" : undefined}>
        <span aria-hidden="true">💡</span> <T en="I’d like to know" zh="我想知道" />
      </Link>
    </nav>
  );
}
