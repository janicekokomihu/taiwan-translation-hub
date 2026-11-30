import T from "@/components/T";
import { setLane } from "@/app/lane-actions";

/**
 * 入境大廳：第一次來的人先選「通道」，就像機場入境時分成「訪客」與「本國人」兩條線。
 * 每個通道都是一個表單按鈕，呼叫 Server Action 把選擇存進 cookie。
 */
export default function ArrivalHall() {
  return (
    <section className="arrival" aria-labelledby="arrival-title">
      {/* 大型指示牌 */}
      <div className="arrival-sign">
        <span className="sign-tag"><span aria-hidden="true">✈</span> <T en="Arrivals" zh="入境" /></span>
        <h1 id="arrival-title" className="display-xl">
          <T en="Welcome to Taiwan Translation Hub" zh="歡迎來到臺灣轉譯站" />
        </h1>
        <p className="lead">
          <T
            en="Before you go through, pick your lane. We’ll set things up for you."
            zh="入境前，先選擇你的通道，我們會幫你安排好接下來的路線。"
          />
        </p>
      </div>

      {/* 兩條通道 */}
      <div className="lanes">
        <form action={setLane.bind(null, "visitor")}>
          <button type="submit" className="lane">
            <span className="lane-top">
              <span className="lane-letter" aria-hidden="true">A</span>
              <span className="lane-icon" aria-hidden="true">🧳</span>
            </span>
            <span className="lane-title"><T en="Visitors" zh="訪客" /> <small><T en="訪客" zh="Visitors" /></small></span>
            <span className="lane-text">
              <T en="First time here? We’ll walk you through Taiwan, one gate at a time." zh="第一次來？我們帶你一站一站認識臺灣。" />
            </span>
            <span className="lane-go"><T en="Enter visitor lane" zh="走訪客通道" /> <span aria-hidden="true">→</span></span>
          </button>
        </form>

        <form action={setLane.bind(null, "local")}>
          <button type="submit" className="lane">
            <span className="lane-top">
              <span className="lane-letter" aria-hidden="true">B</span>
              <span className="lane-icon" aria-hidden="true">🏠</span>
            </span>
            <span className="lane-title"><T en="Locals" zh="在地人" /> <small><T en="在地人" zh="Locals" /></small></span>
            <span className="lane-text">
              <T en="Know Taiwan from the inside? Skip the tour, see what’s new, and start writing." zh="熟悉臺灣？跳過導覽，直接看最新內容、開始撰寫。" />
            </span>
            <span className="lane-go"><T en="Enter local lane" zh="走在地人通道" /> <span aria-hidden="true">→</span></span>
          </button>
        </form>
      </div>

      <p className="fine arrival-note">
        <T en="You can switch lanes anytime. Your choice is saved on this device." zh="隨時可以換通道；選擇只會存在這台裝置上。" />
      </p>
    </section>
  );
}
