import T from "./T";
import { timeAgo } from "@/lib/time";

/** 「3 小時前」：五種語言各算一次，由 CSS 依目前語言顯示其中一個 */
export default function TimeAgo({ iso, now }: { iso: string; now: number }) {
  return (
    <time dateTime={iso}>
      <T
        en={timeAgo(iso, now, "en")}
        zh={timeAgo(iso, now, "zh-Hant-TW")}
        ja={timeAgo(iso, now, "ja")}
        ko={timeAgo(iso, now, "ko")}
        fr={timeAgo(iso, now, "fr")}
      />
    </time>
  );
}
