#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";

const fix = process.argv.includes("--fix");
const unknown = process.argv.slice(2).filter(argument => argument !== "--fix");
if (unknown.length) {
  console.error(`不明な引数です: ${unknown.join(", ")}`);
  process.exit(2);
}

const run = (command, args, label) => {
  console.log(`\n## ${label}`);
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) {
    console.error(`${command} を実行できません: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
};

if (fix) {
  run("node", ["tools/build-priority-support.mjs"], "5市町支援制度まとめの生成");
  run("node", ["tools/build-home-topics.mjs"], "トップページトピックスの生成");
  run("node", ["tools/build-demolition.mjs"], "公費解体ダッシュボードの生成");
  run("node", ["tools/build-temporary-housing.mjs"], "仮設住宅ガイドの生成");
  run("node", ["tools/build-risai-certificate.mjs"], "り災証明書ガイドの生成");
  run("node", ["tools/build-seo.mjs"], "SEO・サイト内検索の生成");
}
run("node", ["tools/build-priority-support.mjs", "--check"], "5市町支援制度まとめ生成物");
run("node", ["tools/build-home-topics.mjs", "--check"], "トップページトピックス生成物");
run("node", ["tools/build-demolition.mjs", "--check"], "公費解体ダッシュボード生成物");
run("node", ["tools/build-temporary-housing.mjs", "--check"], "仮設住宅ガイド生成物");
run("node", ["tools/build-risai-certificate.mjs", "--check"], "り災証明書ガイド生成物");
run("node", ["tools/build-seo.mjs", "--check"], "SEO生成物");
run("node", ["tools/check-data.mjs"], "HTML・災害データ");
run("node", ["scripts/build-site-phase.mjs", "--check"], "サイト局面");

// test-* を自動発見し、テスト追加時のWorkflow登録漏れを防ぐ。
const tests = readdirSync("scripts")
  .filter(file => /^test-.*\.(?:mjs|js)$/.test(file))
  .sort();
for (const test of tests) run("node", [`scripts/${test}`], test);

const syntaxTargets = [
  "contact-form.js",
  "api/contact.mjs",
  "api/contact-token.mjs",
  "lib/contact-form.mjs",
  "site-search.js",
  "priority-support-summary.js",
  "app.js",
  "assets/js/municipalities/hikawa-demolition.js",
  "assets/js/municipalities/yatsushiro-rebuild.js",
  "assets/js/municipalities/yatsushiro-loan.js",
  "assets/js/municipalities/uto-jizokuka.js",
  "assets/js/municipalities/uto-interest-subsidy.js",
  "assets/js/municipalities/kumamoto-saishuppatsu.js",
  "assets/js/municipalities/uto-support.js",
  "assets/js/municipalities/uto-public-services.js",
  "assets/js/municipalities/uki-public-services.js",
  "assets/js/municipalities/yatsushiro-public-services.js",
  "assets/js/municipalities/hikawa-public-services.js",
  "assets/js/municipalities/uki-living-support.js",
  "assets/js/municipalities/hikawa-living-support.js",
  "assets/js/municipalities/yatsushiro-living-support.js",
  "assets/js/municipalities/yatsushiro-safetynet4.js",
  "assets/js/pages/reconstruction-health-care.js",
  "assets/js/pages/reconstruction-family.js",
  "assets/js/pages/reconstruction-work-business.js",
  "assets/js/pages/reconstruction-agriculture-fishery.js",
  "assets/js/pages/reconstruction-category-relations.js",
  "assets/js/pages/reconstruction-action-nav.js",
  "assets/js/pages/reconstruction-consultation-memo.js",
  "assets/js/pages/reconstruction-search.js",
  "scripts/build-reconstruction-search-index.mjs",
  "scripts/build-reconstruction-operations-status.mjs",
  "scripts/report-municipality-nav-quality.mjs",
  "scripts/monitor-reconstruction-sources.mjs",
  "scripts/monitor-guide-official-sources.mjs",
  "scripts/monitor-all-page-official-links.mjs",
  "scripts/page-monitoring-coverage.mjs",
  "scripts/reconstruction-source-change.mjs",
  "scripts/reconstruction-contact-document-policy.mjs",
  "scripts/reconstruction-eligibility-policy.mjs",
  "scripts/build-reconstruction-contact-document-status.mjs",
  "scripts/build-reconstruction-eligibility-status.mjs",
  "scripts/reconstruction-amount-benefit-policy.mjs",
  "scripts/build-reconstruction-amount-benefit-status.mjs",
  "tools/fetch-hq.mjs",
  "tools/fetch-municipality-hq.mjs",
  "tools/fetch-municipality-updates.mjs",
  "tools/fetch-official-topics.mjs",
  "tools/fetch-volunteer-centers.mjs",
  "tools/build-shelters.mjs",
  "tools/build-home-topics.mjs",
  "tools/build-demolition.mjs",
  "tools/build-temporary-housing.mjs",
  "tools/build-risai-certificate.mjs",
  "tools/build-priority-support.mjs"
];
for (const target of syntaxTargets) run("node", ["--check", target], `構文: ${target}`);

run("git", ["diff", "--check"], "空白エラー");
console.log(`\nサイト全体の検査に成功しました（${tests.length}テスト）。`);
