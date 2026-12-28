#!/usr/bin/env node
// 期限切れ・対象災害・確認日の検査そのものが、見つけるべきものを見つけられるかを確かめる
import assert from "node:assert/strict";
import fs from "node:fs";
import { datesIn, findExpired, findExpiredInCode } from "./check-expired-deadlines.mjs";
import { staleDeadlines, stalePages } from "./report-content-health.mjs";

const today = "2026-12-27";
const page = (text) => `<html><body><p>${text}</p></body></html>`;
for (const text of ["受付中（申請期限：令和8年11月2日）", "2026年11月10日まで延長されました", "12月18日まで申請できます", "募集中です。締切は12月18日（必着）"]) {
  assert.equal(findExpired(page(text), today).length, 1, `期限切れを見つけられません: ${text}`);
}
for (const text of ["受付は12月18日で終了しました", "受付中（令和9年1月29日まで）", "11月2日から2027年2月1日まで延長されました", "2026年12月24日更新。申請できます", "完了期限は令和10年（2028年）1月27日まで延長", "2026年12月25日に、申請期限が延長されました"]) {
  assert.deepEqual(findExpired(page(text), today), [], `期限切れではない文です: ${text}`);
}
assert.deepEqual(datesIn("公式案内を確認：2026/12/27 受付開始 2026年9月14日（月）"), [], "確認日・受付開始日は期限ではありません");
assert.equal(findExpiredInCode('html += "<dd>令和8年10月9日（金）まで</dd>";', today).length, 1);
assert.deepEqual(datesIn("R9.1.29、令和10年1月27日、2026-12-28、3月31日"), ["2027-01-29", "2028-01-27", "2026-12-28", "2027-03-31"]);

// 対象の災害名：期限を案内するガイドは、題名か冒頭でどの災害の制度かを示す
// （八代市の生活再建支援金ガイドが、大雨災害用なのに地震用と取り違えられていた）
const guides = fs.readdirSync(".").filter((f) => f.endsWith(".html")).map((name) => ({ name, html: fs.readFileSync(name, "utf8") }))
  .filter(({ html }) => /<meta name="content-source"/.test(html));
assert.ok(guides.length >= 37, "参照基準の meta があるガイドが減っています");
const unnamed = guides.filter(({ html }) => {
  const main = html.slice(html.indexOf("<main")).replace(/<!--[\s\S]*?-->|<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  if (!/期限|締切/.test(main)) return false;
  const head = `${html.match(/<title>([^<]*)/)?.[1]} ${main.slice(0, 1500)}`;
  return !/令和8年熊本地震|令和８年熊本地震|令和7年8月.{0,6}大雨/.test(head);
}).map(({ name }) => name);
assert.deepEqual(unnamed, [], `期限を案内しているのに、題名と冒頭に対象の災害名がありません: ${unnamed.join(", ")}`);

// 確認日の一覧
const data = { deadlines: [
  { title: "古い", date: "2027-01-29", officialStatus: "open", verifiedAt: "2026-11-01", url: "https://example.jp/" },
  { title: "新しい", date: "2027-01-29", officialStatus: "open", verifiedAt: "2026-12-20", url: "https://example.jp/" },
  { title: "終了", date: "2026-11-01", officialStatus: "open", verifiedAt: "2026-10-01", url: "https://example.jp/" },
], coreSubjects: {} };
assert.deepEqual(staleDeadlines(data, today).map((r) => r.name), ["古い"]);
assert.deepEqual(stalePages([
  { name: "a.html", html: '<meta name="content-checked" content="2026-09-13">' },
  { name: "b.html", html: '<meta name="content-checked" content="unknown">' },
  { name: "c.html", html: '<meta name="content-checked" content="2026-12-26">' },
], today).map((p) => p.name), ["b.html", "a.html"]);

const refresh = fs.readFileSync(".github/workflows/refresh-official-data.yml", "utf8");
assert.ok(refresh.includes('SITE_CHECK_WARN_ONLY: "1"') && refresh.includes("scripts/report-content-health.mjs"), "定期更新では、期限切れを警告とIssueで知らせてください");
assert.ok(!fs.readFileSync(".github/workflows/validate-site.yml", "utf8").includes("SITE_CHECK_WARN_ONLY"), "プルリクエストでは、期限切れを失敗にしてください");
console.log(`期限切れ・対象災害・確認日の検査 OK（ガイド${guides.length}ページ）`);
