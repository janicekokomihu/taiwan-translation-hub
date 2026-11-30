// 地圖頁的說明文字：行政區類型解釋＋各縣市重點特色
//
// ⚠️ 這些是「編輯摘要」：只放廣為人知、可在維基百科查證的事實，頁面上會標示出處並開放指正。
//    修改時請維持同樣標準 —— 有爭議或不確定的說法不要寫進來。

import type { PlaceType } from "./places";

type Bi = [en: string, zh: string];

/** 三種行政區是什麼意思 */
export const TYPE_INFO: Record<PlaceType, { count: number; plural: Bi; what: Bi }> = {
  municipality: {
    count: 6,
    plural: ["Special municipalities", "直轄市"],
    what: [
      "The highest level of local government, directly under the central government. Usually large metropolitan areas; they are divided into districts whose heads are appointed by the mayor.",
      "地方自治的最高層級，直接隸屬中央政府，通常是大都會區。轄下分為「區」，區長由市長派任。",
    ],
  },
  county: {
    count: 13,
    plural: ["Counties", "縣"],
    what: [
      "A county-level government that includes towns, townships, and county-administered cities, each with its own elected head.",
      "縣級地方政府，轄下有鄉、鎮、縣轄市，各自有民選的首長。",
    ],
  },
  city: {
    count: 3,
    plural: ["County-level cities", "市"],
    what: [
      "A city at the same level as a county (Keelung, Hsinchu, Chiayi): a single urban area governed on its own rather than as part of a county.",
      "與縣同級的「市」（基隆、新竹、嘉義），是一個獨立治理的都市，不隸屬於縣。",
    ],
  },
};

/** 各縣市 1～3 個重點特色（依網址代號 slug 對應） */
export const HIGHLIGHTS: Record<string, Bi[]> = {
  taipei: [
    ["Seat of the central government, home to the Presidential Office and the Legislative Yuan.", "中央政府所在地，總統府、立法院都在這裡。"],
    ["Taiwan’s political, economic, and cultural center, with landmarks like Taipei 101 and the National Palace Museum.", "臺灣的政治、經濟與文化中心，有臺北 101、國立故宮博物院等地標。"],
  ],
  "new-taipei": [
    ["The most populous municipality in Taiwan, wrapping around Taipei City.", "全臺人口最多的直轄市，環繞著臺北市。"],
    ["Includes Tamsui, Jiufen, and much of the northeast coast.", "淡水、九份與東北角海岸都在這裡。"],
  ],
  keelung: [
    ["A major port city at Taiwan’s northern tip, nicknamed the “Rain Port” for its frequent rain.", "臺灣北端的重要港口城市，因為常下雨，被稱為「雨港」。"],
    ["Famous for the Miaokou night market.", "以廟口夜市聞名。"],
  ],
  taoyuan: [
    ["Home to Taoyuan International Airport, Taiwan’s main international gateway.", "桃園國際機場所在地，是臺灣主要的國際門戶。"],
    ["A large industrial and logistics base next to the Taipei metro area.", "緊鄰臺北都會區的大型工業與物流重鎮。"],
  ],
  "hsinchu-city": [
    ["Home to much of the Hsinchu Science Park, the heart of Taiwan’s semiconductor industry.", "新竹科學園區的主要所在地，是臺灣半導體產業的核心。"],
    ["Known as the “Windy City” for its strong seasonal winds.", "因季風強勁，被稱為「風城」。"],
  ],
  "hsinchu-county": [
    ["A center of Hakka culture, with historic towns like Beipu.", "客家文化重鎮，有北埔等老街聚落。"],
    ["Part of the Hsinchu Science Park area extends into the county.", "新竹科學園區的範圍也延伸到縣內。"],
  ],
  yilan: [
    ["On the Lanyang Plain in the northeast, linked to Taipei by the Hsuehshan Tunnel.", "位於東北部的蘭陽平原，經雪山隧道與臺北相連。"],
    ["Known for hot springs such as Jiaoxi.", "以礁溪等溫泉聞名。"],
  ],
  miaoli: [
    ["A hilly county with a large Hakka population.", "多丘陵，客家人口比例高。"],
    ["Sanyi is known for its woodcarving.", "三義以木雕聞名。"],
  ],
  taichung: [
    ["The largest city in central Taiwan and one of the most populous municipalities.", "中部最大的城市，也是人口最多的直轄市之一。"],
    ["A hub for central Taiwan’s industry and culture.", "中部的產業與文化中心。"],
  ],
  changhua: [
    ["Lukang is a historic port town known for its temples and old streets.", "鹿港是歷史悠久的港口小鎮，以廟宇與老街聞名。"],
    ["Home to the Great Buddha on Baguashan.", "八卦山大佛所在地。"],
  ],
  nantou: [
    ["The only county in Taiwan without a coastline.", "全臺唯一不靠海的縣。"],
    ["Home to Sun Moon Lake.", "日月潭所在地。"],
  ],
  yunlin: [
    ["One of Taiwan’s major agricultural counties.", "臺灣重要的農業大縣之一。"],
    ["Beigang’s Chaotian Temple is a major center of Mazu worship.", "北港朝天宮是媽祖信仰的重要中心。"],
  ],
  "chiayi-city": [
    ["The gateway to Alishan; the Alishan Forest Railway starts here.", "前往阿里山的門戶，阿里山林業鐵路從這裡出發。"],
    ["Famous for its turkey rice.", "以火雞肉飯聞名。"],
  ],
  "chiayi-county": [
    ["Home to the Alishan mountain area.", "阿里山山區所在地。"],
    ["The Tropic of Cancer passes through the county.", "北回歸線通過縣內。"],
  ],
  tainan: [
    ["Often called Taiwan’s oldest city; it was the island’s administrative center for centuries.", "常被稱為臺灣最古老的城市，數百年間都是全島的行政中心。"],
    ["Known for historic temples and street food.", "以古蹟廟宇與小吃聞名。"],
  ],
  kaohsiung: [
    ["The largest city in southern Taiwan and the region’s core hub.", "南臺灣最大的城市，也是南部的核心都市。"],
    ["Home to Taiwan’s largest international port and a major heavy-industry base.", "擁有臺灣最大的國際港，也是重工業重鎮。"],
  ],
  pingtung: [
    ["Taiwan’s southernmost county.", "臺灣最南端的縣。"],
    ["Home to Kenting, Taiwan’s first national park.", "墾丁所在地，是臺灣第一座國家公園。"],
  ],
  penghu: [
    ["An archipelago in the Taiwan Strait, made up of about 90 islands.", "位於臺灣海峽的群島，由約 90 座島嶼組成。"],
    ["Known for its basalt landscapes and strong winter winds.", "以玄武岩地景與冬季強風聞名。"],
  ],
  hualien: [
    ["Taiwan’s largest county by area.", "全臺面積最大的縣。"],
    ["Home to Taroko Gorge.", "太魯閣峽谷所在地。"],
  ],
  taitung: [
    ["On the southeast coast, home to many Indigenous communities.", "位於東南海岸，有許多原住民族部落。"],
    ["Includes Green Island and Orchid Island (Lanyu), home of the Tao people.", "轄有綠島與蘭嶼，蘭嶼是達悟族的家園。"],
  ],
  kinmen: [
    ["An island group just off the coast of Fujian.", "緊鄰福建沿岸的島群。"],
    ["Once a Cold War frontline; known for its kaoliang liquor.", "曾是冷戰前線，以高粱酒聞名。"],
  ],
  lienchiang: [
    ["The Matsu Islands, off the coast near Fuzhou.", "也就是馬祖列島，位於福州外海。"],
    ["Known for military tunnels and the glowing “blue tears” on its beaches.", "以軍事坑道與海邊的「藍眼淚」聞名。"],
  ],
};
