import T from "@/components/T";
import { setLane } from "@/app/lane-actions";
import type { Lane } from "@/lib/lane";

/** 首頁最上方的小條：顯示目前在哪條通道，並可以切換 */
export default function LaneBar({ lane }: { lane: Lane }) {
  const other: Lane = lane === "visitor" ? "local" : "visitor";
  return (
    <div className="lane-bar">
      <span className="lane-bar-now">
        <span aria-hidden="true">{lane === "visitor" ? "🧳" : "🏠"}</span>{" "}
        {lane === "visitor" ? <T en="Visitor lane · A" zh="訪客通道 · A" /> : <T en="Local lane · B" zh="在地人通道 · B" />}
      </span>
      <form action={setLane.bind(null, other)}>
        <button type="submit" className="text-link lane-switch">
          {other === "local" ? <T en="Switch to the local lane →" zh="改走在地人通道 →" /> : <T en="Switch to the visitor lane →" zh="改走訪客通道 →" />}
        </button>
      </form>
    </div>
  );
}
