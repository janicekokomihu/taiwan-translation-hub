// ═══════════════════════════════════════════════════════════
// 多語字典小工具
//   node scripts/i18n.mjs          → 列出日、韓、法文各還缺幾句翻譯（以及多出來、已經用不到的）
//   node scripts/i18n.mjs --dump   → 把「所有需要翻譯的英文＋中文對照」寫到 src/i18n/source.json（翻譯時參考）
//
// 原理：掃描 src 裡所有 <T en="…" zh="…" />、{ en: "…", zh: "…" }、["英文", "中文"]、t(lang, "…", "…")，
// 再加上縣市名稱與資料庫預設的 9 個類別，整理出「網站上會出現的英文」清單，和字典比對。
// ═══════════════════════════════════════════════════════════
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const CJK = /[㐀-鿿]/;
const LATIN = /[A-Za-z]/;
const STR = String.raw`"((?:[^"\\]|\\.)*)"`;
const unescape = (s) => JSON.parse(`"${s}"`);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

const pairs = new Map(); // 英文 → 中文
const add = (en, zh) => {
  en = en.trim();
  if (!en || !LATIN.test(en) || en.includes("${")) return;
  if (!pairs.has(en)) pairs.set(en, zh.trim());
};

const patterns = [
  new RegExp(String.raw`\ben=(?:${STR}|\{${STR}\})\s+zh=(?:${STR}|\{${STR}\})`, "g"),   // <T en="…" zh="…" />
  new RegExp(String.raw`\ben:\s*${STR},\s*zh:\s*${STR}`, "g"),                          // { en: "…", zh: "…" }
  new RegExp(String.raw`\[\s*${STR}\s*,\s*${STR}\s*,?\s*\]`, "g"),                       // ["English", "中文"]（可跨行、結尾可有逗號）
  new RegExp(String.raw`\bt\(\s*lang,\s*${STR},\s*${STR}\s*\)`, "g"),                   // t(lang, "…", "…")
];

for (const file of walk(join(ROOT, "src"))) {
  if (file.includes("/i18n/")) continue;
  const src = readFileSync(file, "utf8");
  for (const re of patterns) {
    for (const m of src.matchAll(re)) {
      const g = m.slice(1).filter((x) => x !== undefined);
      const [en, zh] = g.map(unescape);
      if (re === patterns[2] && !CJK.test(zh)) continue; // 陣列只收「英文、中文」配對
      add(en, zh);
    }
  }
}

// 其他命名方式的配對：{ enText: "…", zhText: "…" }、{ enLead: "…", zhLead: "…" } 等（en 與 zh 後面接同一個字尾）
for (const file of walk(join(ROOT, "src"))) {
  if (file.includes("/i18n/")) continue;
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(new RegExp(String.raw`\ben([A-Z]\w*):\s*${STR},\s*zh\1:\s*${STR}`, "g"))) add(unescape(m[2]), unescape(m[3]));
}

// { hintEn: "…", hintZh: "…" }：前面同一個字首、結尾是 En／Zh
for (const file of walk(join(ROOT, "src"))) {
  if (file.includes("/i18n/")) continue;
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(new RegExp(String.raw`\b([a-z]\w*)En:\s*${STR},\s*\1Zh:\s*${STR}`, "g"))) add(unescape(m[2]), unescape(m[3]));
}

// 縣市：完整英文名＋地圖上用的短名（Taipei City → Taipei；重複時保留全名，例如 Hsinchu City／Hsinchu County）
const placesSrc = readFileSync(join(ROOT, "src/content/places.ts"), "utf8");
const places = [...placesSrc.matchAll(/p\("[A-Z]",\s*"[a-z-]+",\s*"([^"]+)",\s*"([^"]+)"/g)].map((m) => ({ zh: m[1], en: m[2] }));
const strip = (en) => en.replace(/ (City|County)( \(Matsu\))?$/, "$2");
for (const pl of places) {
  add(pl.en, pl.zh);
  const short = places.filter((o) => strip(o.en) === strip(pl.en)).length > 1 ? pl.en : strip(pl.en);
  add(short, pl.zh.replace(/[市縣]$/, ""));
}

// 資料庫預設的 9 個類別（名稱存在資料庫裡，但畫面一樣透過 <T> 顯示）
const seed = readFileSync(join(ROOT, "supabase/migrations/20261130000002_fun_fact_forum.sql"), "utf8");
for (const m of seed.matchAll(/\('[a-z-]+',\s*'([^']+)',\s*'([^']+)'/g)) add(m[1], m[2]);

const all = [...pairs.keys()].sort();

if (process.argv.includes("--dump")) {
  writeFileSync(join(ROOT, "src/i18n/source.json"), JSON.stringify(Object.fromEntries(all.map((k) => [k, pairs.get(k)])), null, 2) + "\n");
  console.log(`寫入 src/i18n/source.json：${all.length} 句`);
}

let missingTotal = 0;
for (const lang of ["ja", "ko", "fr"]) {
  const dict = JSON.parse(readFileSync(join(ROOT, `src/i18n/${lang}.json`), "utf8"));
  const missing = all.filter((k) => !dict[k]);
  const unused = Object.keys(dict).filter((k) => !pairs.has(k));
  missingTotal += missing.length;
  console.log(`${lang}: ${all.length - missing.length}/${all.length} 已翻譯` + (missing.length ? `，缺 ${missing.length} 句` : " ✓") + (unused.length ? `（${unused.length} 句已用不到）` : ""));
  if (process.argv.includes("--list")) missing.forEach((k) => console.log("   - " + k));
}
process.exitCode = missingTotal > 0 ? 1 : 0; // 有缺漏時回傳失敗，之後可以放進自動檢查
