// 旅行工具箱：對在臺灣旅行有幫助的官方或廣泛使用的網站、App 與電話
//
// ⚠️ 只收錄官方或普遍使用、確定存在的服務。網址於 2026-11-30 逐一檢查過可以連線。
//    新增時請維持同樣標準；有疑慮的寧可不放，並歡迎社群透過 GitHub 回報或建議。

type Bi = [en: string, zh: string];

export type ResourceKind = "website" | "app" | "hotline";
export type ResourceGroup = "help" | "move" | "plan" | "apps";

export type Resource = {
  id: string;
  name: Bi;
  desc: Bi;
  kind: ResourceKind;
  group: ResourceGroup;
  scope: "taiwan" | string; // "taiwan" = 全臺適用；其他是縣市代號（例如 taipei）
  url?: string;
  phone?: string;
};

export const CHECKED_ON = "2026-11-30";

export const GROUPS: { key: ResourceGroup; icon: string; title: Bi; lead: Bi }[] = [
  { key: "help", icon: "🆘", title: ["Emergencies & help", "緊急與求助"], lead: ["Save these before you need them.", "出發前先存起來，以備不時之需。"] },
  { key: "move", icon: "🚆", title: ["Getting around", "交通"], lead: ["Trains, metros, buses, bikes, and the cards that pay for them.", "火車、捷運、公車、單車，以及搭乘用的票卡。"] },
  { key: "plan", icon: "🧭", title: ["Plan your trip", "行程規劃"], lead: ["Official tourism sites for ideas, events, and maps.", "官方觀光網站：行程靈感、活動與地圖。"] },
  { key: "apps", icon: "📱", title: ["Handy apps", "實用 App"], lead: ["Apps that make daily life in Taiwan easier.", "讓在臺灣的日常更方便的 App。"] },
];

export const KIND_LABELS: Record<ResourceKind, Bi> = {
  website: ["Website", "網站"],
  app: ["App", "App"],
  hotline: ["Phone", "電話"],
};

export const RESOURCES: Resource[] = [
  // ─────────── 緊急與求助（全臺）───────────
  { id: "police", group: "help", kind: "hotline", scope: "taiwan", phone: "110",
    name: ["Police", "報案（警察）"], desc: ["Emergency police line, nationwide.", "全臺緊急報案電話。"] },
  { id: "fire", group: "help", kind: "hotline", scope: "taiwan", phone: "119",
    name: ["Fire & ambulance", "消防與救護車"], desc: ["Fires, medical emergencies, and rescues.", "火災、緊急醫療與救援。"] },
  { id: "tourist-hotline", group: "help", kind: "hotline", scope: "taiwan", phone: "0800-011-765",
    name: ["Tourist Information Hotline", "旅遊諮詢熱線"], desc: ["Free, 24 hours a day, with help in English and other languages.", "免付費、24 小時服務，提供英語等多種語言協助。"] },
  { id: "immigration", group: "help", kind: "website", scope: "taiwan", url: "https://www.immigration.gov.tw/",
    name: ["National Immigration Agency", "內政部移民署"], desc: ["Visas, entry rules, and help for foreign visitors.", "簽證、入境規定與外籍旅客服務。"] },
  { id: "cdc", group: "help", kind: "website", scope: "taiwan", url: "https://www.cdc.gov.tw/",
    name: ["Taiwan CDC", "疾病管制署"], desc: ["Official health advice, including for travelers.", "官方衛生資訊，包含旅遊健康建議。"] },
  { id: "cwa", group: "help", kind: "website", scope: "taiwan", url: "https://www.cwa.gov.tw/",
    name: ["Central Weather Administration", "中央氣象署"], desc: ["Forecasts, typhoon warnings, and earthquake reports.", "天氣預報、颱風警報與地震資訊。"] },

  // ─────────── 交通（全臺）───────────
  { id: "tra", group: "move", kind: "website", scope: "taiwan", url: "https://www.railway.gov.tw/",
    name: ["Taiwan Railway", "臺灣鐵路"], desc: ["Round-the-island trains, timetables, and tickets.", "環島鐵路的時刻表與訂票。"] },
  { id: "thsr", group: "move", kind: "website", scope: "taiwan", url: "https://www.thsrc.com.tw/",
    name: ["Taiwan High Speed Rail", "台灣高鐵"], desc: ["Fast trains along the west coast; book online or in the T Express app.", "西部的高速鐵路，可上網或用 T Express App 訂票。"] },
  { id: "shuttle", group: "move", kind: "website", scope: "taiwan", url: "https://www.taiwantrip.com.tw/",
    name: ["Taiwan Tourist Shuttle", "台灣好行"], desc: ["Buses from train stations to popular scenic spots.", "從車站直達熱門景點的觀光公車。"] },
  { id: "easycard", group: "move", kind: "website", scope: "taiwan", url: "https://www.easycard.com.tw/",
    name: ["EasyCard", "悠遊卡"], desc: ["Tap-to-pay card for metros, buses, trains, and convenience stores.", "搭捷運、公車、火車與在超商付款的感應票卡。"] },
  { id: "ipass", group: "move", kind: "website", scope: "taiwan", url: "https://www.i-pass.com.tw/",
    name: ["iPASS", "一卡通"], desc: ["Another tap-to-pay transit card, widely accepted.", "另一種普遍通用的感應票卡。"] },
  { id: "youbike", group: "move", kind: "website", scope: "taiwan", url: "https://www.youbike.com.tw/",
    name: ["YouBike", "YouBike 微笑單車"], desc: ["Public bike sharing in many cities; pay with a transit card.", "多個城市的公共自行車，可用票卡付款。"] },
  { id: "tpe-airport", group: "move", kind: "website", scope: "taoyuan", url: "https://www.taoyuan-airport.com/",
    name: ["Taoyuan International Airport", "桃園國際機場"], desc: ["Flights, terminals, and transport into the city.", "航班、航廈資訊與進市區的交通。"] },
  { id: "tymetro", group: "move", kind: "website", scope: "taoyuan", url: "https://www.tymetro.com.tw/",
    name: ["Taoyuan Airport MRT", "桃園機場捷運"], desc: ["The rail link between the airport and Taipei.", "連接機場與臺北的捷運。"] },
  { id: "taipei-metro", group: "move", kind: "website", scope: "taipei", url: "https://www.metro.taipei/",
    name: ["Taipei Metro", "臺北捷運"], desc: ["Routes, fares, and the network map for Taipei and New Taipei.", "臺北與新北的路線、票價與路網圖。"] },
  { id: "taipei-metro-ntp", group: "move", kind: "website", scope: "new-taipei", url: "https://www.metro.taipei/",
    name: ["Taipei Metro", "臺北捷運"], desc: ["Most of New Taipei is served by the Taipei Metro network.", "新北大部分地區都在臺北捷運路網內。"] },
  { id: "tmrt", group: "move", kind: "website", scope: "taichung", url: "https://www.tmrt.com.tw/",
    name: ["Taichung MRT", "台中捷運"], desc: ["Routes and fares for Taichung’s metro.", "台中捷運的路線與票價。"] },
  { id: "krtc", group: "move", kind: "website", scope: "kaohsiung", url: "https://www.krtc.com.tw/",
    name: ["Kaohsiung Metro", "高雄捷運"], desc: ["Metro and light rail around Kaohsiung.", "高雄的捷運與輕軌。"] },

  // ─────────── 行程規劃 ───────────
  { id: "taiwan-tourism", group: "plan", kind: "website", scope: "taiwan", url: "https://www.taiwan.net.tw/",
    name: ["Taiwan Tourism (official)", "臺灣觀光官方網站"], desc: ["Attractions, festivals, and itineraries across Taiwan.", "全臺景點、節慶與行程建議。"] },
  { id: "travel-taipei", group: "plan", kind: "website", scope: "taipei", url: "https://www.travel.taipei/",
    name: ["Taipei Travel", "臺北旅遊網"], desc: ["Taipei City’s official travel site.", "臺北市官方旅遊網站。"] },
  { id: "travel-ntp", group: "plan", kind: "website", scope: "new-taipei", url: "https://newtaipei.travel/",
    name: ["New Taipei City Travel", "新北旅客"], desc: ["Official travel guide to New Taipei, from Tamsui to Jiufen.", "新北市官方旅遊網站，從淡水到九份。"] },
  { id: "travel-taoyuan", group: "plan", kind: "website", scope: "taoyuan", url: "https://travel.tycg.gov.tw/",
    name: ["Taoyuan Travel", "桃園觀光導覽網"], desc: ["Taoyuan City’s official travel site.", "桃園市官方旅遊網站。"] },
  { id: "travel-taichung", group: "plan", kind: "website", scope: "taichung", url: "https://travel.taichung.gov.tw/",
    name: ["Taichung Tourism", "台中觀光旅遊網"], desc: ["Taichung City’s official travel site.", "台中市官方旅遊網站。"] },
  { id: "travel-tainan", group: "plan", kind: "website", scope: "tainan", url: "https://www.twtainan.net/",
    name: ["Tainan Travel", "台南旅遊網"], desc: ["Tainan City’s official travel site.", "台南市官方旅遊網站。"] },
  { id: "travel-kaohsiung", group: "plan", kind: "website", scope: "kaohsiung", url: "https://khh.travel/",
    name: ["Kaohsiung Travel", "高雄旅遊網"], desc: ["Kaohsiung City’s official travel site.", "高雄市官方旅遊網站。"] },

  // ─────────── 實用 App（全臺）───────────
  { id: "line", group: "apps", kind: "app", scope: "taiwan", url: "https://www.line.me/",
    name: ["LINE", "LINE"], desc: ["The most widely used messaging app in Taiwan; many shops use it too.", "臺灣最普遍的通訊軟體，許多店家也用它聯絡。"] },
  { id: "taxi", group: "apps", kind: "app", scope: "taiwan", url: "https://www.55688.com.tw/",
    name: ["Taiwan Taxi (55688)", "台灣大車隊 55688"], desc: ["Book a taxi by app or by calling 55688 from a mobile phone.", "用 App 或手機撥 55688 叫計程車。"] },
];

/** 這個地方適用的資源：全臺通用＋該縣市專屬 */
export function resourcesFor(scope: string | null) {
  return RESOURCES.filter((r) => r.scope === "taiwan" || (scope !== null && r.scope === scope));
}

/** 有專屬資源的縣市（篩選列用） */
export const SCOPED_PLACES = Array.from(new Set(RESOURCES.map((r) => r.scope).filter((s) => s !== "taiwan")));
