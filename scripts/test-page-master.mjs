// ページマスタ（config/pages.json）と受付状況定義（config/reception-statuses.json）の整合性を検査する。
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const rootHtmlFiles = fs
  .readdirSync(new URL("..", import.meta.url))
  .filter((f) => f.endsWith(".html"))
  .sort();

const master = JSON.parse(read("config/pages.json"));
assert.ok(Array.isArray(master.pages), "config/pages.json に pages 配列が必要です");
assert.equal(master.pages.length, rootHtmlFiles.length, `ページマスタ件数(${master.pages.length})がルートHTML数(${rootHtmlFiles.length})と一致しません`);

const seenIds = new Set();
const seenFiles = new Set();
for (const p of master.pages) {
  const requiredKeys = p.status === "verification"
    ? ["pageId", "url", "file", "category", "municipality", "audience", "status"]
    : ["pageId", "url", "file", "title", "category", "municipality", "audience", "status"];
  for (const key of requiredKeys) {
    assert.ok(p[key] !== undefined && p[key] !== "", `${p.file || "(unknown)"}: ${key} が空です`);
  }
  assert.ok(!seenIds.has(p.pageId), `pageId が重複しています: ${p.pageId}`);
  assert.ok(!seenFiles.has(p.file), `file が重複しています: ${p.file}`);
  seenIds.add(p.pageId);
  seenFiles.add(p.file);
  assert.ok(rootHtmlFiles.includes(p.file), `存在しないファイルを参照しています: ${p.file}`);
}

const statuses = JSON.parse(read("config/reception-statuses.json"));
const requiredLabels = [
  "受付中",
  "まもなく締切",
  "事前相談が必要",
  "受付終了",
  "受付開始前",
  "最新情報を確認中",
  "受付状況不明",
];
assert.ok(Array.isArray(statuses.statuses), "config/reception-statuses.json に statuses 配列が必要です");
for (const label of requiredLabels) {
  assert.ok(statuses.statuses.some((s) => s.label === label), `受付状況定義に「${label}」がありません`);
}

// 全HTMLの tel: リンクに郵便番号誤認識・桁不足・市外局番重複がないことを検査する。
const EMERGENCY_NUMBERS = new Set(["110", "118", "119", "171", "188", "189"]);
for (const file of rootHtmlFiles) {
  const html = read(file);
  for (const m of html.matchAll(/href="tel:([^"]+)"/g)) {
    const digits = m[1].replace(/\D/g, "");
    if (EMERGENCY_NUMBERS.has(digits)) continue;
    assert.ok(digits.length >= 10 && digits.length <= 11, `${file}: 不正な電話番号リンク tel:${m[1]} (${digits.length}桁)`);
    assert.ok(!/^096503|^09603/.test(digits), `${file}: 市外局番が重複した電話番号リンク tel:${m[1]}`);
  }
}

console.log(`ページマスタ・受付状況定義・telリンク整合: ${master.pages.length}ページ / ${statuses.statuses.length}区分 検査OK`);
