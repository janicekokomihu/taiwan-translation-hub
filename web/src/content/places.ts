// 臺灣 22 個直轄市、縣、市的基本資料（伺服器、瀏覽器共用）
// id 對應內政部縣市界線資料（taiwan-atlas）裡的 COUNTYID
// 只放「確定正確」的資訊：名稱、行政類型、所屬區域、維基百科連結；詳細介紹交給有出處的知識卡與文章

export type PlaceType = "municipality" | "city" | "county";
export type Region = "north" | "central" | "south" | "east" | "islands";

export type Place = {
  id: string; // COUNTYID
  slug: string; // 網址用，例如 /explore?place=tainan
  zh: string;
  en: string;
  type: PlaceType;
  region: Region;
  wikiZh: string; // 中文維基百科條目名稱
  wikiEn: string; // 英文維基百科條目名稱
  tags: string[]; // 站上貼文用哪些標籤算「跟這裡有關」
};

export const TYPE_LABELS: Record<PlaceType, [en: string, zh: string]> = {
  municipality: ["Special municipality", "直轄市"],
  city: ["City", "市"],
  county: ["County", "縣"],
};

// 常見的五區分法：北、中、南、東、金馬
export const REGION_LABELS: Record<Region, [en: string, zh: string]> = {
  north: ["Northern Taiwan", "北部"],
  central: ["Central Taiwan", "中部"],
  south: ["Southern Taiwan", "南部"],
  east: ["Eastern Taiwan", "東部"],
  islands: ["Kinmen & Matsu", "金馬"],
};

export const REGION_ORDER: Region[] = ["north", "central", "south", "east", "islands"];

/** 由中文名產生常見寫法的標籤：臺南市 → 臺南、台南、臺南市、台南市，再加上英文 */
function tagsFor(zh: string, en: string): string[] {
  const short = zh.replace(/[市縣]$/, "");
  const variants = [short, zh].flatMap((s) => [s, s.replace(/臺/g, "台")]);
  return Array.from(new Set([...variants, en.toLowerCase().replace(/[^a-z]/g, "")]));
}

function p(id: string, slug: string, zh: string, en: string, type: PlaceType, region: Region, wikiZh: string, wikiEn: string, enTag = slug): Place {
  return { id, slug, zh, en, type, region, wikiZh, wikiEn, tags: tagsFor(zh, enTag) };
}

export const PLACES: Place[] = [
  p("A", "taipei", "臺北市", "Taipei City", "municipality", "north", "臺北市", "Taipei"),
  p("F", "new-taipei", "新北市", "New Taipei City", "municipality", "north", "新北市", "New Taipei", "newtaipei"),
  p("C", "keelung", "基隆市", "Keelung City", "city", "north", "基隆市", "Keelung"),
  p("H", "taoyuan", "桃園市", "Taoyuan City", "municipality", "north", "桃園市", "Taoyuan, Taiwan"),
  p("O", "hsinchu-city", "新竹市", "Hsinchu City", "city", "north", "新竹市", "Hsinchu", "hsinchu"),
  p("J", "hsinchu-county", "新竹縣", "Hsinchu County", "county", "north", "新竹縣", "Hsinchu County", "hsinchu"),
  p("G", "yilan", "宜蘭縣", "Yilan County", "county", "north", "宜蘭縣", "Yilan County, Taiwan"),
  p("K", "miaoli", "苗栗縣", "Miaoli County", "county", "central", "苗栗縣", "Miaoli County"),
  p("B", "taichung", "臺中市", "Taichung City", "municipality", "central", "臺中市", "Taichung"),
  p("N", "changhua", "彰化縣", "Changhua County", "county", "central", "彰化縣", "Changhua County"),
  p("M", "nantou", "南投縣", "Nantou County", "county", "central", "南投縣", "Nantou County"),
  p("P", "yunlin", "雲林縣", "Yunlin County", "county", "central", "雲林縣", "Yunlin County"),
  p("I", "chiayi-city", "嘉義市", "Chiayi City", "city", "south", "嘉義市", "Chiayi", "chiayi"),
  p("Q", "chiayi-county", "嘉義縣", "Chiayi County", "county", "south", "嘉義縣", "Chiayi County", "chiayi"),
  p("D", "tainan", "臺南市", "Tainan City", "municipality", "south", "臺南市", "Tainan"),
  p("E", "kaohsiung", "高雄市", "Kaohsiung City", "municipality", "south", "高雄市", "Kaohsiung"),
  p("T", "pingtung", "屏東縣", "Pingtung County", "county", "south", "屏東縣", "Pingtung County"),
  p("X", "penghu", "澎湖縣", "Penghu County", "county", "south", "澎湖縣", "Penghu"),
  p("U", "hualien", "花蓮縣", "Hualien County", "county", "east", "花蓮縣", "Hualien County"),
  p("V", "taitung", "臺東縣", "Taitung County", "county", "east", "臺東縣", "Taitung County"),
  p("W", "kinmen", "金門縣", "Kinmen County", "county", "islands", "金門縣", "Kinmen"),
  // 連江縣一般稱為「馬祖」，標籤兩種都算
  { ...p("Z", "lienchiang", "連江縣", "Lienchiang County (Matsu)", "county", "islands", "連江縣", "Lienchiang County"), tags: ["連江", "連江縣", "馬祖", "matsu", "lienchiang"] },
];

/** 清單用的英文短名：去掉 City／County，但「新竹市／新竹縣」這種同名的要保留，才分得出來 */
export function shortEn(place: Place): string {
  const strip = (pl: Place) => pl.en.replace(/ (City|County)( \(Matsu\))?$/, "$2");
  const dupes = PLACES.filter((pl) => strip(pl) === strip(place)).length > 1;
  return dupes ? place.en : strip(place);
}

export const PLACE_BY_SLUG = new Map(PLACES.map((pl) => [pl.slug, pl]));
export const PLACE_BY_ID = new Map(PLACES.map((pl) => [pl.id, pl]));

export function wikiUrl(lang: "zh" | "en", title: string) {
  const base = lang === "zh" ? "https://zh.wikipedia.org/zh-tw/" : "https://en.wikipedia.org/wiki/";
  return base + encodeURIComponent(title.replace(/ /g, "_"));
}
