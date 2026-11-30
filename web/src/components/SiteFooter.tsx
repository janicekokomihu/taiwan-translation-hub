import T from "./T";

const README = "https://github.com/janicekokomihu/taiwan-translation-hub#readme";

export default function SiteFooter() {
  return (
    <footer>
      <div className="wrap">
        <T
          en={
            <>
              Text is licensed under{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.en">CC BY-SA 4.0</a>. For
              the full design concept, see the <a href={README}>project README</a>.
            </>
          }
          zh={
            <>
              文字內容採用{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant">CC BY-SA 4.0</a>{" "}
              授權。完整設計概念請見 <a href={README}>專案說明</a>。
            </>
          }
        />
      </div>
    </footer>
  );
}
