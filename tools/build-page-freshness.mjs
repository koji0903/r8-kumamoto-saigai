#!/usr/bin/env node
/**
 * 「公式情報 参照基準」の帯（org-site.js が表示）のもとになる meta を、ガイドページに書き込む・検査する。
 *
 *   <meta name="content-source" content="もとにした公式資料（版・基準日）">
 *   <meta name="content-checked" content="2026-12-27">   … 公式ページを実際に開いて確かめた日
 *                                  "2026-12-13/2026-12-27" … 項目ごとに日付が違うとき（古い日/新しい日）
 *                                  "unknown"               … 確かめた日が分からないとき
 *   <meta name="content-checked-note" content="…">       … どこまで確かめたか（任意）
 *
 * - 解体・仮設住宅・り災証明・5市町まとめは、sources/ のデータから毎回作る。手で直さない。
 * - それ以外のページは、内容を確かめて直した人がそのページの meta を書き換える。
 *   自動更新の日付や、ほかの項目の確認日を写さないこと。
 *
 *   node tools/build-page-freshness.mjs          # 生成・更新
 *   node tools/build-page-freshness.mjs --check  # 差分と書式の検査
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");
const read = file => readFileSync(join(ROOT, file), "utf8");
const json = file => JSON.parse(read(file));
const esc = value => String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const jp = date => { const [y, m, d] = date.split("-").map(Number); return `${y}年${m}月${d}日`; };
const range = dates => {
  const sorted = [...new Set(dates.filter(Boolean))].sort();
  if (!sorted.length) return "unknown";
  return sorted.length === 1 ? sorted[0] : `${sorted[0]}/${sorted.at(-1)}`;
};
const collect = (value, key, out = []) => {
  if (Array.isArray(value)) value.forEach(item => collect(item, key, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) {
    if (k === key && typeof v === "string") out.push(v); else collect(v, key, out);
  }
  return out;
};

const demolition = json("sources/demolition-data.json").municipalities;
const housing = json("sources/temporary-housing-progress.json");
const deadlines = json("public-data/recovery/deadlines.json").deadlines;
const housingTotal = key => housing.municipalities.reduce((sum, item) => sum + item[key], 0);
const housingChecks = deadlines.filter(d => /建設型応急住宅/.test(d.title));

const generated = {
  "demolition.html": {
    source: `${demolition.length}市町村の公費解体・自費解体の公式ページ`,
    note: "市町村ごとに確認日が違います。各市町村の欄をご覧ください",
    checked: range(collect(demolition, "checked")),
  },
  "temporary-housing.html": {
    source: `熊本県の整備状況（${jp(housing.asOf)}時点・${housingTotal("districts")}団地${housingTotal("units").toLocaleString("ja-JP")}戸）と各市町の募集案内`,
    checked: range(housingChecks.map(item => item.verifiedAt)),
    note: "募集の期限を確かめた日です。団地・戸数は県の資料の時点です",
  },
  "risai-certificate.html": {
    source: "各市町村のり災証明書の公式ページ",
    checked: range(collect(json("sources/risai-certificate-data.json"), "checked")),
    note: "受付状況と期限を確かめた日です",
  },
  "priority-support-summary.html": {
    source: "宇土市・宇城市・氷川町・八代市・熊本市の公式ページ",
    checked: range(collect(json("sources/priority-support-matrix.json"), "checked")),
    note: "表に「公式で確認」と日付がある項目だけを確かめた日です。日付のない項目は確認日が分かりません",
  },
};
for (const item of demolition) {
  const page = `${item.id}-demolition.html`;
  if (existsSync(join(ROOT, page))) generated[page] = { source: `${item.name}の公費解体・自費解体の公式ページ`, checked: range(collect(item, "checked")), note: "受付状況と申請期限を確かめた日です" };
}
const metaOf = (html, name) => html.match(new RegExp(`<meta name="${name}" content="([^"]*)">`))?.[1];
const stale = [];
const errors = [];
const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
let count = 0;

for (const [page, value] of Object.entries(generated)) {
  const html = read(page);
  const block = [["content-source", value.source], ["content-checked", value.checked], ["content-checked-note", value.note]]
    .filter(([, content]) => content).map(([name, content]) => `  <meta name="${name}" content="${esc(content)}">\n`).join("");
  const stripped = html.replace(/[ \t]*<meta name="content-(?:source|checked|checked-note)" content="[^"]*">\n/g, "");
  const next = stripped.replace(/([ \t]*<meta name="description" content="[^"]*"\s*\/?>\n?)/, (_, description) => `${description.replace(/\n?$/, "\n")}${block}`);
  if (next === html) continue;
  if (checkOnly) stale.push(page); else writeFileSync(join(ROOT, page), next);
}

for (const page of readdirSync(ROOT).filter(name => name.endsWith(".html"))) {
  const html = read(page);
  const source = metaOf(html, "content-source");
  const checked = metaOf(html, "content-checked");
  if (source === undefined && checked === undefined) continue;
  count += 1;
  if (!source || !checked) { errors.push(`${page}: content-source と content-checked は両方必要です`); continue; }
  if (checked === "unknown") continue;
  const dates = checked.split("/");
  if (dates.length > 2 || dates.some(date => !/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)))) errors.push(`${page}: 確認日の書式が違います（${checked}）`);
  else if (dates.some(date => date > today)) errors.push(`${page}: 確認日が未来です（${checked}）`);
  else if (dates.length === 2 && dates[0] >= dates[1]) errors.push(`${page}: 確認日の範囲は「古い日/新しい日」で書いてください（${checked}）`);
}
if (stale.length) errors.push(`参照基準の meta が未更新です: ${stale.join(", ")}（node tools/build-page-freshness.mjs を実行してください）`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`参照基準（もとにした資料・内容の確認日）: ${count}ページ ${checkOnly ? "一致しています OK" : "を確認・生成しました"}`);
