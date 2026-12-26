#!/usr/bin/env node
/**
 * 監視で見つかったことを、対象ごとに1件のIssueへまとめる。
 *
 *   node scripts/sync-monitor-issues.mjs findings.json [--resolve-missing=接頭辞] [--dry-run]
 *
 * findings.json: [{ "key": "guide-source:uto-repair", "state": "open" | "resolved", "title": "…", "body": "…" }]
 *
 * - 本文の目印 <!-- monitor-key: … --> で同じ対象のIssueを探し、開いていれば追記、なければ新しく作る。
 * - "once": true の項目は、すでにIssueが開いていれば何もしない（同じ指摘を毎日追記しない）。
 * - --resolve-missing=link: のように指定すると、その接頭辞の目印を持つIssueのうち、今回の検出に無いものを解決として閉じる。
 * - "existingOnly": true の項目は、判定できなかった対象。新しく作らず、開いているIssueも閉じない。
 * - state が resolved のときは、目印のあるIssueだけに理由を書いて閉じる。
 *   目印のないIssue（この仕組みより前に作られたもの・人が作ったもの）には触れない。
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const marker = (key) => `<!-- monitor-key: ${key} -->`;

/** いま開いているIssueと検出結果から、行うことを決める（通信しない） */
export function planIssueActions(findings, openIssues, { resolveMissing = null } = {}) {
  const open = new Set(findings.filter((f) => f.state !== "resolved").map((f) => f.key));
  const missing = resolveMissing === null ? [] : openIssues.flatMap((issue) => {
    const key = (issue.body || "").match(/<!-- monitor-key: (\S+) -->/)?.[1];
    return key?.startsWith(resolveMissing) && !open.has(key)
      ? [{ type: "close", number: issue.number, body: "今回の監視では検出されなくなったため、解決したものとして閉じます。" }] : [];
  });
  const planned = findings.flatMap((finding) => {
    const existing = openIssues.find((issue) => (issue.body || "").includes(marker(finding.key)));
    if (finding.state === "resolved") return existing ? [{ type: "close", number: existing.number, body: finding.body }] : [];
    if (finding.existingOnly || (existing && finding.once)) return [];
    if (existing) return [{ type: "comment", number: existing.number, body: finding.body }];
    return [{ type: "create", title: finding.title, body: `${marker(finding.key)}\n${finding.body}` }];
  });
  return [...planned, ...missing.filter((action) => !planned.some((other) => other.number === action.number))];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
  const dryRun = process.argv.includes("--dry-run");
  if (!file) { console.error("検出結果のJSONを指定してください"); process.exit(2); }
  const findings = JSON.parse(fs.readFileSync(file, "utf8"));
  const resolveMissing = process.argv.find((arg) => arg.startsWith("--resolve-missing="))?.slice("--resolve-missing=".length) || null;
  if (!findings.length && !resolveMissing) { console.log("Issueに反映する内容はありません。"); process.exit(0); }
  const gh = (args, input) => execFileSync("gh", args, { encoding: "utf8", input });
  const openIssues = JSON.parse(gh(["issue", "list", "--state", "open", "--limit", "500", "--json", "number,body"]));
  for (const action of planIssueActions(findings, openIssues, { resolveMissing })) {
    console.log(`${dryRun ? "[dry-run] " : ""}${action.type} ${action.number ? `#${action.number}` : action.title}`);
    if (dryRun) continue;
    if (action.type === "create") gh(["issue", "create", "--title", action.title, "--body-file", "-"], action.body);
    else {
      gh(["issue", "comment", String(action.number), "--body-file", "-"], action.body);
      if (action.type === "close") gh(["issue", "close", String(action.number)]);
    }
  }
}
