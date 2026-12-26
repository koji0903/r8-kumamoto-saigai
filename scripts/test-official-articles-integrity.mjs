#!/usr/bin/env node
// 公式発表アーカイブ（official-articles/*.html / sources/official/articles/*.json）の
// 文字化け（Unicode置換文字 U+FFFD・EUC化け字 ǯ）および取得ロジックの回帰テスト。
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const htmlDir = "official-articles";
const jsonDir = "sources/official/articles";

const htmlFiles = fs.readdirSync(htmlDir).filter((f) => f.endsWith(".html"));
const badHtml = [];
for (const f of htmlFiles) {
  const txt = fs.readFileSync(path.join(htmlDir, f), "utf8");
  if (/\uFFFD/.test(txt) || /ǯ/.test(txt)) {
    badHtml.push(f);
  }
}
assert.deepEqual(badHtml, [], `文字化けが残っているアーカイブHTMLがあります: ${badHtml.join(", ")}`);

const jsonFiles = fs.readdirSync(jsonDir).filter((f) => f.endsWith(".json") && f !== "archive-index.json");
const badJson = [];
for (const f of jsonFiles) {
  const txt = fs.readFileSync(path.join(jsonDir, f), "utf8");
  if (/\uFFFD/.test(txt) || /ǯ/.test(txt)) {
    badJson.push(f);
  }
}
assert.deepEqual(badJson, [], `文字化けが残っているアーカイブJSONがあります: ${badJson.join(", ")}`);

const archiver = fs.readFileSync("tools/archive-official-articles.mjs", "utf8");
assert.match(archiver, /function inspectArchiveBody\(/, "archive-official-articles.mjs に本文異常検知（inspectArchiveBody）が必要です");
assert.match(archiver, /上書き防止/, "archive-official-articles.mjs に正常な既存アーカイブの上書き防止ガードが必要です");
assert.match(archiver, /archive-unavailable-notice/, "archive-official-articles.mjs に復元不能時の公式原文案内フォールバックが必要です");

console.log(`公式発表アーカイブ健全性テスト OK（HTML ${htmlFiles.length}件・JSON ${jsonFiles.length}件・文字化け0件）`);
