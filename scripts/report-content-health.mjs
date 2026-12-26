#!/usr/bin/env node
/**
 * 期限切れの案内と、確認日が古い制度を一覧にする（定期更新で使う。サイトは直さない）。
 *
 *   node scripts/report-content-health.mjs [--findings=ファイル] [--today=YYYY-MM-DD]
 *
 * --findings を付けると、scripts/sync-monitor-issues.mjs が読む形でも書き出す（種類ごとに1件のIssueへまとめる）。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkSite, jstToday } from "./check-expired-deadlines.mjs";

const STALE_DAYS = 30;
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);

/** 受付中の期限と主な6制度のうち、公式で確かめた日が30日より古いもの。期限が近い順 */
export function staleDeadlines({ deadlines, coreSubjects }, today, limit = STALE_DAYS) {
  const rows = deadlines
    .filter((d) => d.officialStatus !== "closed" && (!d.date || d.date >= today))
    .map((d) => ({ name: d.title, date: d.date || null, verifiedAt: d.verifiedAt, url: d.url }));
  for (const [id, subject] of Object.entries(coreSubjects)) for (const [muni, item] of Object.entries(subject)) {
    if (typeof item === "object" && !item.deadlineIds.length) rows.push({ name: `${subject.name}（${id}:${muni}・期限なし）`, date: null, verifiedAt: item.verifiedAt, url: null });
  }
  return rows.filter((row) => daysBetween(row.verifiedAt, today) > limit)
    .sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999") || a.verifiedAt.localeCompare(b.verifiedAt));
}

/** ガイドページのうち、内容の確認日が30日より古い・分からないもの */
export function stalePages(pages, today, limit = STALE_DAYS) {
  return pages.flatMap(({ name, html }) => {
    const checked = html.match(/<meta name="content-checked" content="([^"]+)">/)?.[1];
    if (!checked) return [];
    if (checked === "unknown") return [{ name, checked: null }];
    const oldest = checked.split("/")[0];
    return daysBetween(oldest, today) > limit ? [{ name, checked: oldest }] : [];
  }).sort((a, b) => (a.checked || "").localeCompare(b.checked || ""));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const today = process.argv.find((a) => a.startsWith("--today="))?.slice(8) || jstToday();
  const findingsPath = process.argv.find((a) => a.startsWith("--findings="))?.slice(11);
  const expired = checkSite(today);
  const old = staleDeadlines(JSON.parse(fs.readFileSync("public-data/recovery/deadlines.json", "utf8")), today);
  const pages = stalePages(fs.readdirSync(".").filter((f) => f.endsWith(".html")).map((name) => ({ name, html: fs.readFileSync(name, "utf8") })), today);
  const expiredText = expired.map((r) => `- \`${r.page}\`（${r.date}）${r.sentence.slice(0, 160)}`).join("\n");
  const oldText = [
    old.length ? `受付中の期限・主な制度（確認日が${STALE_DAYS}日より古いもの・期限が近い順）\n${old.map((r) => `- ${r.name}｜期限 ${r.date || "なし"}｜確認日 ${r.verifiedAt}${r.url?.startsWith("http") ? `｜${r.url}` : ""}`).join("\n")}` : "",
    pages.length ? `ガイドページ（内容の確認日が${STALE_DAYS}日より古い・分からないもの）\n${pages.map((p) => `- \`${p.name}\`｜${p.checked ? `確認日 ${p.checked}` : "確認日が分からない"}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
  const summary = `## 期限切れの案内 ${expired.length}件\n\n${expiredText || "なし"}\n\n## 確認日が古い制度 ${old.length}件・ガイド ${pages.length}ページ\n\n${oldText || "なし"}\n`;
  console.log(summary);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  if (findingsPath) {
    const findings = [];
    if (expired.length) findings.push({
      key: "content-health:expired", state: "open", once: true, title: "【要更新】期限が過ぎた案内が、受付中のように出ている可能性",
      body: `${expiredText}\n\n公式ページを開いて、延長されていれば新しい期限に、終わっていれば「受付終了」に直してください。同じ状態でプルリクエストを出すと「サイト整合性チェック」が失敗します。最新の一覧は \`node scripts/report-content-health.mjs\` で確認できます。0件になると、このIssueを自動で閉じます。`,
    });
    if (old.length) findings.push({
      key: "content-health:stale", state: "open", once: true, title: "【要確認】公式で確かめた日が30日より古い制度",
      body: `${oldText}\n\n公式ページを開いて確かめ、\`public-data/recovery/deadlines.json\` の \`verifiedAt\` を直してください。確かめていないものの日付は変えないでください。0件になると、このIssueを自動で閉じます。`,
    });
    fs.writeFileSync(findingsPath, `${JSON.stringify(findings, null, 2)}\n`);
  }
}
