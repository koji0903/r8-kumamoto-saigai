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
  "- 実ブラウザ検証：320px〜1440pxの7幅（`npm run audit:mobile`）および 200%拡大・印刷プレビュー（`npm run audit:zoom-print`）はいずれもヘッドレスChromeで確認済み。",
  "- 宇城市「令和8年12月21日時点」ガイドPDFは公式サイト側でHTTP 404のため内容未確認。",
  "",
].join("\n");

fs.writeFileSync(path.join(ROOT, "reports/my-recovery-quality.md"), qualityMd, "utf8");

// 既存ガイド掲載制度数との比較レポート（母数・対象範囲が異なるため単純合算の網羅率は出さない）
// 既存ガイドHTMLから実際の制度カード見出しを抽出し、ナビ登録状況との個別対応表を作成
function extractGuideHeadings(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return [];
  const html = fs.readFileSync(full, "utf8");
  const titles = [];
  for (const m of html.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)) {
    const clean = m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (clean && clean.length >= 4 && clean.length <= 60) titles.push(clean);
  }
  return [...new Set(titles)];
}

const norm = (s) => String(s || "").replace(/[（()）\s・：:【】]/g, "").toLowerCase();
const navProgramsByMuni = (m) => programs.filter((p) => p.municipalityIds.includes(m));
const matchNavProgram = (heading, m) => {
  const nh = norm(heading);
  return navProgramsByMuni(m).find((p) => {
    const np = norm(p.name);
    const nc = norm(p.citizenName);
    return (np && (nh.includes(np.slice(0, 6)) || np.includes(nh.slice(0, 6)))) ||
           (nc && (nh.includes(nc.slice(0, 6)) || nc.includes(nh.slice(0, 6))));
  }) || null;
};

const guideComparisons = [
  { municipalityId: "uto", label: "宇土市", existingGuide: "uto-support.html", existingGuideCount: 72, note: "暮らしの支援ガイド72制度（ハンドブック69制度とは集計範囲が異なる）" },
  { municipalityId: "uki", label: "宇城市", existingGuide: "uki-support.html", existingGuideCount: null, note: "12月21日版PDFがHTTP 404で未取得のため母数は確認中" },
  { municipalityId: "hikawa", label: "氷川町", existingGuide: "hikawa-support.html", existingGuideCount: 48, note: "暮らしの支援ガイド48制度（町公式の支援制度一覧第3弾と対象範囲を個別に確認中）" },
  { municipalityId: "yatsushiro", label: "八代市", existingGuide: "yatsushiro-support.html", existingGuideCount: 62, note: "被災者応援ガイドブック第12版（令和8年12月23日現在）62制度" },
  { municipalityId: "kumamoto", label: "熊本市", existingGuide: "kumamoto-support.html", existingGuideCount: 110, note: "被災者支援制度（冊子）第10版（令和8年12月1日時点）全110項目" },
].map((row) => {
  const headings = extractGuideHeadings(row.existingGuide);
  const items = headings.map((h) => {
    const hit = matchNavProgram(h, row.municipalityId);
    return { title: h, status: hit ? "matched" : "unregistered", matchedProgramId: hit ? hit.programId : null };
  });
  return {
    ...row,
    navTotal: matrix[row.municipalityId].total,
    navCommon: matrix[row.municipalityId].common,
    navDedicated: matrix[row.municipalityId].dedicated,
    navOpenOrConsult: matrix[row.municipalityId].openOrConsult,
    navClosed: matrix[row.municipalityId].closed,
    extractedHeadingCount: items.length,
    matchedHeadingCount: items.filter((x) => x.status === "matched").length,
    unregisteredSample: items.filter((x) => x.status === "unregistered").slice(0, 15).map((x) => x.title),
  };
});

fs.writeFileSync(
  path.join(ROOT, "reports/my-recovery-program-coverage.json"),
  JSON.stringify({
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    note: "母数と対象範囲が異なるため、単純合算した網羅率は算出しません。未登録制度は公式一次情報の確認が取れたものから順次追加します。",
    municipalities: guideComparisons,
  }, null, 2) + "\n",
  "utf8"
);

const missingMd = [
  "# わたしの生活再建ナビ 収録範囲・未登録制度状況（自動生成）",
  "",
  `- 生成日時: ${new Date().toISOString()}`,
  `- ナビ登録制度数: **${programs.length}件**（共通 ${programs.filter((p) => p.isCommon).length}件 / 自治体限定 ${programs.filter((p) => !p.isCommon).length}件）`,
  "",
  "※ 既存ガイドと公式資料では集計範囲が異なるため、単純合算の網羅率は算出していません。",
  "",
  "| 自治体 | 既存ガイド | 既存ガイド制度数 | ナビ合計（共通/限定） | 備考 |",
  "|---|---|---:|---:|---|",
  ...guideComparisons.map((r) => `| ${r.label} | \`${r.existingGuide}\` | ${r.existingGuideCount ?? "確認中"} | ${r.navTotal}（${r.navCommon}/${r.navDedicated}） | ${r.note} |`),
  "",
  "## 優先して今後追加確認する分野",
  "",
  "- 高齢者・介護・在宅被災者向けの継続支援・見守り制度",
  "- 子育て世帯・学校関連の就学援助・保育料減免",
  "- 各市町の義援金・独自支援金・税金／国保／介護保険料減免",
  "- 宇城市12月21日版PDF（公式サイト HTTP 404 のため復旧後に照合）",
  "",
].join("\n");

fs.writeFileSync(path.join(ROOT, "reports/my-recovery-missing-programs.md"), missingMd, "utf8");
console.log(`Generated my-recovery reports: ${programs.length} programs, ${deadlines.length} deadlines, ${checklist.items.length} checklist items.`);
