/**
 * 小福：臺灣黑熊寶寶（原創角色），用 SVG 畫成。
 * SVG 是用「程式碼」描述的向量圖：放多大都不會糊，顏色也能用 CSS 控制。
 * 胸前的白色 V 字是臺灣黑熊最有名的特徵。
 * 各部位加上 class，讓 globals.css 做動畫：上下呼吸（pet-body）、眨眼（pet-eyes）、揮手（pet-arm）。
 */
export default function PetBear() {
  return (
    <svg className="pet-svg" viewBox="0 0 100 112" aria-hidden="true" focusable="false">
      {/* 地上的影子 */}
      <ellipse className="pet-shadow" cx="50" cy="106" rx="26" ry="4.5" />

      <g className="pet-body">
        {/* 腳 */}
        <ellipse className="fur" cx="37" cy="100" rx="10" ry="6" />
        <ellipse className="fur" cx="63" cy="100" rx="10" ry="6" />

        {/* 身體 */}
        <ellipse className="fur" cx="50" cy="80" rx="27" ry="23" />
        {/* 胸前的 V 字（月牙形白毛） */}
        <path className="pet-v" d="M33 70 Q50 92 67 70 Q50 82 33 70Z" />

        {/* 左手；右手會揮動 */}
        <ellipse className="fur" cx="25" cy="84" rx="7.5" ry="10" transform="rotate(18 25 84)" />
        <g className="pet-arm">
          <ellipse className="fur" cx="76" cy="72" rx="7.5" ry="10" transform="rotate(-35 76 72)" />
        </g>

        {/* 耳朵 */}
        <circle className="fur" cx="27" cy="20" r="10" />
        <circle className="fur" cx="73" cy="20" r="10" />
        <circle className="pet-ear" cx="27" cy="20" r="5" />
        <circle className="pet-ear" cx="73" cy="20" r="5" />

        {/* 頭 */}
        <circle className="fur" cx="50" cy="40" r="27" />

        {/* 眼睛（會眨） */}
        <g className="pet-eyes">
          <circle className="pet-eye-white" cx="39" cy="36" r="5.2" />
          <circle className="pet-eye-white" cx="61" cy="36" r="5.2" />
          <circle className="pet-pupil" cx="40" cy="37" r="3.2" />
          <circle className="pet-pupil" cx="62" cy="37" r="3.2" />
          <circle className="pet-spark" cx="41.2" cy="35.6" r="1.1" />
          <circle className="pet-spark" cx="63.2" cy="35.6" r="1.1" />
        </g>

        {/* 腮紅 */}
        <ellipse className="pet-blush" cx="29" cy="49" rx="5" ry="3" />
        <ellipse className="pet-blush" cx="71" cy="49" rx="5" ry="3" />

        {/* 嘴巴周圍、鼻子、微笑 */}
        <ellipse className="pet-muzzle" cx="50" cy="51" rx="12.5" ry="9.5" />
        <ellipse className="pet-nose" cx="50" cy="46.5" rx="4.6" ry="3.2" />
        <path className="pet-mouth" d="M45.5 52.5 Q50 57 54.5 52.5" />
      </g>
    </svg>
  );
}
