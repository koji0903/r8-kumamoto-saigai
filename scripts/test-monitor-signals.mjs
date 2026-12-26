#!/usr/bin/env node
// 公式ページ監視の判定と、Issueのまとめ方を検査する（通信しない）
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { classifyStatus, diffKeyLines, groupReviewQueue, isDateOnlyNoise } from "./monitor-signals.mjs";
import { marker, planIssueActions } from "./sync-monitor-issues.mjs";

// 更新日や時刻だけの行は無視し、制度の期限は無視しない
for (const line of ["2026年12月25日", "2026年12月25日更新", "更新日：2026年12月25日更新", "最終更新日：2026年12月25日", "13:45", "2026年12月25日 13:45"]) assert.ok(isDateOnlyNoise(line), `無視すべき行です: ${line}`);
for (const line of ["令和9年3月31日（水曜日）", "申請期限：2027年3月31日まで", "令和９年１月２９日（金）", "2027年1月29日まで", "受付時間 9:00〜17:00"]) assert.ok(!isDateOnlyNoise(line), `期限や受付時間を無視しています: ${line}`);
assert.deepEqual(diffKeyLines(["2026年12月24日更新", "申請期限 12月28日"], ["2026年12月25日更新", "申請期限 12月28日"]), { added: [], removed: [] });
assert.deepEqual(diffKeyLines(["申請期限 12月28日"], ["申請期限 3月31日"]), { added: ["申請期限 3月31日"], removed: ["申請期限 12月28日"] });

// 404・410だけを「なくなった可能性」とし、403・429・5xx・通信不能は判定不能のままにする
for (const status of [404, 410]) assert.equal(classifyStatus(status), "gone");
for (const status of [0, 403, 429, 500, 503]) assert.equal(classifyStatus(status), "unavailable");

// 同じ対象は1件にまとめる。目印のないIssueには触れない
const issues = [
  { number: 1, body: "以前の仕組みで作られたIssue" },
  { number: 2, body: `${marker("guide-source:a")}\n変更` },
  { number: 3, body: `${marker("link:https://example.jp/x")}\n404` },
];
const finding = (key, extra = {}) => ({ key, state: "open", title: "t", body: "b", ...extra });
assert.deepEqual(planIssueActions([finding("guide-source:a")], issues).map((a) => [a.type, a.number]), [["comment", 2]]);
assert.deepEqual(planIssueActions([finding("guide-source:a", { once: true })], issues), []);
assert.deepEqual(planIssueActions([finding("guide-source:b")], issues).map((a) => a.type), ["create"]);
assert.ok(planIssueActions([finding("guide-source:b")], issues)[0].body.startsWith(marker("guide-source:b")));
assert.deepEqual(planIssueActions([finding("guide-source:a", { state: "resolved" })], issues).map((a) => [a.type, a.number]), [["close", 2]]);
assert.deepEqual(planIssueActions([finding("guide-source:z", { state: "resolved" })], issues), []);
assert.deepEqual(planIssueActions([], issues, { resolveMissing: "link:" }).map((a) => [a.type, a.number]), [["close", 3]]);
assert.deepEqual(planIssueActions([finding("link:https://example.jp/x", { once: true })], issues, { resolveMissing: "link:" }), []);

// 判定できなかった対象は、新しく作らず、閉じもしない
assert.deepEqual(planIssueActions([{ key: "link:https://example.jp/x", state: "open", existingOnly: true }], issues, { resolveMissing: "link:" }), []);
assert.deepEqual(planIssueActions([{ key: "link:https://example.jp/y", state: "open", existingOnly: true }], []), []);

// 確認待ちは資料ごとに1件
const queue = JSON.parse(readFileSync("reports/reconstruction-source-review-queue.json", "utf8"));
const groups = groupReviewQueue(queue.items);
assert.equal(groups.length, new Set(queue.items.map((item) => item.sourceId)).size);
assert.equal(groups.reduce((sum, group) => sum + group.eventCount, 0), queue.items.length);

// 監視先に、なくなったページのURLを戻さない（宇土市の応急修理）
const watch = readFileSync("sources/guide-official-watch.json", "utf8");
assert.ok(!watch.includes("/article/view/1307/16406.html"), "404になった宇土市の旧ページを監視しています（現在は 1243/16523）");
for (const file of ["monitor-guide-official-sources", "monitor-guide-editions", "monitor-all-page-official-links", "monitor-living-support-coverage"]) {
  const workflow = readFileSync(`.github/workflows/${file}.yml`, "utf8");
  assert.ok(workflow.includes("scripts/sync-monitor-issues.mjs monitor-findings.json") && !workflow.includes("gh issue create"), `${file}.yml は対象ごとに1件のIssueへまとめてください`);
}
// 引用符のない1行の値に「: 」や行末の「:」があると、GitHubがWorkflow全体を読めず監視が止まる
const unsafePlainValue = (line) => {
  const value = line.match(/^\s*(?:- )?[\w-]+:\s+(.*)$/)?.[1]?.replace(/\s+#.*$/, "").trimEnd() ?? "";
  return !/^["'|>[{&*]/.test(value) && /:(?:\s|$)/.test(value);
};
assert.ok(unsafePlainValue("        run: node a.mjs --resolve-missing=link:"));
assert.ok(unsafePlainValue("        run: echo a: b"));
assert.ok(!unsafePlainValue("        run: node a.mjs https://example.jp/"));
for (const file of readdirSync(".github/workflows").filter((name) => /\.ya?ml$/.test(name))) {
  let blockIndent = -1;
  readFileSync(`.github/workflows/${file}`, "utf8").split("\n").forEach((line, index) => {
    if (!line.trim()) return;
    const indent = line.search(/\S/);
    if (blockIndent >= 0 && indent > blockIndent) return;
    blockIndent = /:\s*[|>][+-]?\d*\s*$/.test(line) ? indent : -1;
    if (line.trim().startsWith("#")) return;
    assert.ok(!unsafePlainValue(line), `${file}:${index + 1} の値はYAMLとして読めません。「run: |」で次の行に書くか引用符で囲んでください`);
  });
}
console.log(`監視の判定・Issueのまとめ方 OK（確認待ち ${queue.items.length}回 → ${groups.length}資料）`);
