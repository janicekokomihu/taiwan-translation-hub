// 三層知識架構的共用資料：首頁卡片與三個分頁都從這裡讀取，文字只寫一次。

export type Bi = [en: string, zh: string]; // 一組雙語文字：[英文, 中文]

export type Layer = {
  href: string;
  cls: "top" | "base" | "fun"; // 對應 globals.css 的配色
  name: Bi;
  kind: Bi; // 這一層的性質
  lead: Bi; // 一句話說明
  points: Bi[]; // 這一層的規則
  relation: Bi; // 跟其他層的關係
  badge?: Bi;
  emoji: string; // 磚塊與分頁上的大貼圖
  fill: "orange" | "lime" | "pink"; // 首頁磚塊的底色
  template?: string; // GitHub 上的範本
};

const REPO = "https://github.com/janicekokomihu/taiwan-translation-hub";

export const layers: Layer[] = [
  {
    href: "/articles",
    cls: "top",
    emoji: "✍️",
    fill: "orange",
    name: ["Articles", "專題文章"],
    kind: ["Interpretation layer · what it means", "詮釋層・意味著什麼"],
    lead: [
      "Signed essays that interpret what Taiwan means, with a clear thesis and an open stance.",
      "有署名的專題文章，提出明確論點、公開立場，詮釋臺灣意味著什麼。",
    ],
    points: [
      ["Signed by a lead author, with a clear thesis and a statement of position", "有主筆署名，有明確論點與立場聲明"],
      ["The community can propose revisions, additions, and counterarguments", "社群可提出修訂、補充與反方觀點"],
      ["Each article includes an “argument map” and “further conversations”", "每篇附「論點地圖」與「延伸對話」"],
    ],
    relation: ["Articles cite knowledge cards as their factual basis.", "專題引用知識卡作為事實依據。"],
    template: `${REPO}/blob/main/articles/_template.md`,
  },
  {
    href: "/cards",
    cls: "base",
    emoji: "🗂️",
    fill: "lime",
    name: ["Knowledge Cards", "知識卡"],
    kind: ["Fact layer · what it is", "事實層・是什麼"],
    lead: [
      "Short, neutral, verifiable entries that everyone writes and improves together.",
      "簡短、中立、可查證的條目，由所有人共同編寫、持續改進。",
    ],
    points: [
      ["Short entries on people, events, places, concepts, and sources", "人物、事件、地點、概念、文獻的短條目"],
      ["Neutral, verifiable, and written by everyone together", "中立、可驗證，所有人共同編寫"],
      ["Reusable across many articles as a shared factual foundation", "可被多篇專題重複引用，成為共同的事實底座"],
    ],
    relation: [
      "Cards are the shared foundation that articles cite. Fun facts that find a reliable source are promoted here.",
      "知識卡是專題共同引用的事實底座；Fun Fact 找到可靠出處後，也會升級到這裡。",
    ],
    template: `${REPO}/blob/main/knowledge-cards/_template.md`,
  },
  {
    href: "/fun-facts",
    cls: "fun",
    emoji: "🤯",
    fill: "pink",
    name: ["Fun Facts", "Fun Fact"],
    kind: ["Curiosity layer · what people say", "好奇層・聽說是這樣"],
    lead: [
      "Curious things people have heard about Taiwan, always clearly labeled as unverified.",
      "大家聽說過的臺灣趣聞，一律清楚標示「未查證」。",
    ],
    points: [
      ["Anyone can share one quickly, with no source required", "任何人都能隨手分享，不必附出處"],
      ["Always labeled “unverified,” so readers can judge for themselves", "一律標示「未查證」，讀者自行判斷"],
      ["A playful entry point that sparks curiosity and leads to research", "輕鬆有趣的入口，引發好奇、帶出查證"],
    ],
    relation: [
      "Once a reliable source is found, a fun fact can be promoted to a knowledge card.",
      "找到可靠出處後，Fun Fact 可升級為知識卡。",
    ],
    badge: ["Unverified", "未查證"],
  },
];
