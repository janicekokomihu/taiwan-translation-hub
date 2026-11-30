// 「3 小時前」這類相對時間。Intl.RelativeTimeFormat 是瀏覽器與 Node 內建的多語系格式工具

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

export function timeAgo(iso: string, now: number, locale: "en" | "zh-Hant-TW"): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000); // 過去的時間是負數
  const fmt = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return fmt.format(Math.round(seconds / size), unit);
  }
  return locale === "en" ? "just now" : "剛剛";
}

/**
 * 這次請求的「現在時間」。伺服器元件在每次請求時只呼叫一次，
 * 再把同一個值傳給所有子元件，讓整頁的「幾小時前」都用同一個基準。
 */
export function requestTime(): number {
  return Date.now();
}
