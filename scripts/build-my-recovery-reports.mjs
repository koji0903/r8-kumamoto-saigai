#!/usr/bin/env node
// public-data/recovery/*.json の実データから監査・網羅性レポートを自動生成する（件数の手書きズレを防止）。
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));

const questions = readJson("config/recovery-questions.json").questions;
const programs = readJson("public-data/recovery/programs.json").programs;
const deadlines = readJson("public-data/recovery/deadlines.json").deadlines;
const checklist = readJson("public-data/recovery/checklist.json");

const munis = ["uto", "uki", "hikawa", "yatsushiro", "kumamoto", "other"];
const matrix = {};
const coverage = {};
for (const m of munis) {
  const matched = programs.filter((p) => p.municipalityIds.includes(m));
  coverage[m] = matched.length;
  matrix[m] = {
    total: matched.length,
    common: matched.filter((p) => p.isCommon).length,
    dedicated: matched.filter((p) => !p.isCommon).length,
    openOrConsult: matched.filter((p) => p.status !== "closed" && p.status !== "checking").length,
    closed: matched.filter((p) => p.status === "closed").length,
    checking: matched.filter((p) => p.status === "checking").length,
    programIds: matched.map((p) => p.programId),
  };
}

const programIds = new Set(programs.map((p) => p.programId));
const orphanDeadlines = deadlines.filter((d) => !programIds.has(d.programId)).map((d) => d.deadlineId);
const multiRoundCounts = {};
for (const d of deadlines) {
  multiRoundCounts[d.programId] = (multiRoundCounts[d.programId] || 0) + 1;
}

const deadlineConsistency = {
  schemaVersion: "1.0.0",
  generatedAt: new Date().toISOString(),
  totalDeadlines: deadlines.length,
  orphanDeadlineIds: orphanDeadlines,
  activeCount: deadlines.filter((d) => d.officialStatus === "open").length,
  closedCount: deadlines.filter((d) => d.officialStatus === "closed").length,
  tbdCount: deadlines.filter((d) => d.officialStatus === "tbd").length,
  programsWithMultipleDeadlines: Object.entries(multiRoundCounts)
    .filter(([, count]) => count > 1)
    .map(([programId, count]) => ({ programId, count })),
};

fs.writeFileSync(
  path.join(ROOT, "reports/my-recovery-coverage.json"),
  JSON.stringify({
    schemaVersion: "2.0.0",
    generatedAt: new Date().toISOString(),
    totalQuestions: questions.length,
    totalPrograms: programs.length,
    totalDeadlines: deadlines.length,
    totalChecklistItems: checklist.items.length,
    coverageByMunicipality: coverage,
    note: "スクリプトによる実データ自動算出。架空データ・未確認制度は含みません。",
  }, null, 2) + "\n",
  "utf8"
);

fs.writeFileSync(
  path.join(ROOT, "reports/my-recovery-municipality-matrix.json"),
  JSON.stringify({ schemaVersion: "1.0.0", generatedAt: new Date().toISOString(), municipalities: matrix }, null, 2) + "\n",
  "utf8"
);

fs.writeFileSync(
  path.join(ROOT, "reports/my-recovery-deadline-consistency.json"),
  JSON.stringify(deadlineConsistency, null, 2) + "\n",
  "utf8"
);

const qualityMd = [
  "# わたしの生活再建ナビ 品質確認レポート（自動生成）",
  "",
  `- 生成日時: ${new Date().toISOString()}`,
  `- 公開URL: \`/my-recovery.html\``,
  `- 質問数: **${questions.length}件**`,
  `- 登録制度数: **${programs.length}件**（うち共通制度 ${programs.filter((p) => p.isCommon).length}件 / 自治体限定 ${programs.filter((p) => !p.isCommon).length}件）`,
  `- 期限データ数: **${deadlines.length}件**（孤立参照 ${orphanDeadlines.length}件）`,
  `- チェックリスト項目数: **${checklist.items.length}件**`,
  `- 複数回・複数期限対応制度: **${deadlineConsistency.programsWithMultipleDeadlines.map((x) => `${x.programId}(${x.count}件)`).join(", ") || "なし"}**`,
  "",
  "## 自治体別カバー数",
  "",
  "| 自治体 | 合計 | 共通制度 | 自治体限定 | 受付中・相談 | 受付終了 |",
  "|---|---:|---:|---:|---:|---:|",
  ...munis.map((m) => `| ${m} | ${matrix[m].total} | ${matrix[m].common} | ${matrix[m].dedicated} | ${matrix[m].openOrConsult} | ${matrix[m].closed} |`),
  "",
  "## 未実施・制約",
  "",
  "- 実ブラウザ（320px〜1440px・200%拡大・印刷プレビュー）での視覚検証は本環境にブラウザ未導入のため未実施。",
  "- 宇城市「令和8年12月21日時点」ガイドPDFは公式サイト側でHTTP 404のため内容未確認。",
  "",
].join("\n");

fs.writeFileSync(path.join(ROOT, "reports/my-recovery-quality.md"), qualityMd, "utf8");
console.log(`Generated my-recovery reports: ${programs.length} programs, ${deadlines.length} deadlines, ${checklist.items.length} checklist items.`);
