import { Suspense } from "react";
import T from "@/components/T";
import ArrivalHall from "@/components/home/ArrivalHall";
import VisitorHome from "@/components/home/VisitorHome";
import LocalHome from "@/components/home/LocalHome";
import { getLane } from "@/lib/lane";

/**
 * 首頁：依「通道」呈現不同版本
 *   還沒選 → 入境大廳（選擇訪客或在地人）
 *   訪客   → 登機證＋行程導覽
 *   在地人 → 歡迎回家＋出發時刻表
 */
export default function Home() {
  return (
    <main className="wrap home">
      <Suspense fallback={<p className="muted" style={{ padding: "72px 0" }}><T en="Welcome…" zh="歡迎…" /></p>}>
        <Lobby />
      </Suspense>
    </main>
  );
}

async function Lobby() {
  const lane = await getLane(); // 讀 cookie：這位訪客選過哪條通道
  if (lane === "visitor") return <VisitorHome />;
  if (lane === "local") return <LocalHome />;
  return <ArrivalHall />;
}
