#!/usr/bin/env node

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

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
  run("node", ["tools/build-public-services-noscript.mjs"], "公的施設マップ noscript 静的一覧の生成");
  run("node", ["tools/build-near-deadlines.mjs"], "期限が近い手続きの生成");
  run("node", ["tools/build-pictograms.mjs"], "ピクトグラムの生成");
  run("node", ["tools/build-visual-guide.mjs"], "「絵で分かる」図の生成");
  run("node", ["tools/build-page-freshness.mjs"], "参照基準（資料・確認日）の生成");
  run("node", ["tools/build-seo.mjs"], "SEO・サイト内検索の生成");
}
run("node", ["tools/build-priority-support.mjs", "--check"], "5市町支援制度まとめ生成物");
run("node", ["tools/build-home-topics.mjs", "--check"], "トップページトピックス生成物");
run("node", ["tools/build-demolition.mjs", "--check"], "公費解体ダッシュボード生成物");
run("node", ["tools/build-temporary-housing.mjs", "--check"], "仮設住宅ガイド生成物");
run("node", ["tools/build-risai-certificate.mjs", "--check"], "り災証明書ガイド生成物");
run("node", ["tools/build-public-services-noscript.mjs", "--check"], "公的施設マップ noscript 静的一覧生成物");
run("node", ["tools/build-near-deadlines.mjs", "--check"], "期限が近い手続き生成物");
run("node", ["tools/build-pictograms.mjs", "--check"], "ピクトグラム生成物");
run("node", ["tools/build-visual-guide.mjs", "--check"], "「絵で分かる」図の生成物");
run("node", ["tools/build-page-freshness.mjs", "--check"], "参照基準（資料・確認日）");
run("node", ["tools/build-seo.mjs", "--check"], "SEO生成物");
run("node", ["tools/check-data.mjs"], "HTML・災害データ");
run("node", ["scripts/build-site-phase.mjs", "--check"], "サイト局面");
// 期限切れの案内：プルリクエストと手元では失敗、定期更新（SITE_CHECK_WARN_ONLY=1）では警告だけにしてIssueで知らせる
run("node", ["scripts/check-expired-deadlines.mjs", ...(process.env.SITE_CHECK_WARN_ONLY === "1" ? ["--warn"] : [])], "期限切れの検査");

// test-* を自動発見し、テスト追加時のWorkflow登録漏れを防ぐ。
const tests = readdirSync("scripts")
  .filter(file => /^test-.*\.(?:mjs|js)$/.test(file))
  .sort();

// 互いに独立なので手分けして走らせる。ファイルを書くテストと実ブラウザのテストは、ほかと重ねずに1つずつ走らせる。
const TEST_WORKERS = 4;
const isExclusive = file => file.includes("browser") || /\b(?:writeFile|rmSync|unlink|spawn|execFile)/.test(readFileSync(`scripts/${file}`, "utf8"));
const runTest = file => new Promise(resolve => {
  const child = spawn("node", [`scripts/${file}`], { stdio: ["ignore", "pipe", "pipe"] });
  let output = "";
  child.stdout.on("data", chunk => { output += chunk; });
  child.stderr.on("data", chunk => { output += chunk; });
  child.on("error", error => resolve({ file, ok: false, output: error.message }));
  child.on("close", code => resolve({ file, ok: code === 0, output }));
});
const failedTests = [];
const report = ({ file, ok, output }) => {
  console.log(`\n## ${file}\n${output.trimEnd()}`);
  if (!ok) failedTests.push({ file, output });
};
const shared = tests.filter(file => !isExclusive(file));
await Promise.all(Array.from({ length: TEST_WORKERS }, async () => {
  for (let file = shared.shift(); file; file = shared.shift()) report(await runTest(file));
}));
for (const file of tests.filter(isExclusive)) report(await runTest(file));
if (failedTests.length) {
  console.error(`\n失敗したテスト（${failedTests.length}件）:`);
  for (const { file, output } of failedTests) console.error(`\n--- ${file}\n${output.trimEnd().split("\n").slice(-25).join("\n")}`);
  process.exit(1);
}

// 構文検査の対象は Git 管理下の JS/MJS から自動で集める（ファイルの追加・移設時の登録漏れを防ぐ）。
// test-* は上で実行済み、vendor/ は外部ライブラリなので対象外。
const syntaxTargets = spawnSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "*.js", "*.mjs"], { encoding: "utf8" })
  .stdout.split("\0")
  .filter(file => file && existsSync(file) && !/^(?:vendor\/|scripts\/test-)/.test(file))
  .sort();
console.log(`\n## 構文: JavaScript ${syntaxTargets.length}ファイル`);
if (!syntaxTargets.length) {
  console.error("構文検査の対象が見つかりません（git ls-files の結果が空です）");
  process.exit(1);
}
const syntaxFailures = syntaxTargets.filter(target => {
  const result = spawnSync("node", ["--check", target], { stdio: ["ignore", "ignore", "inherit"] });
  return result.status !== 0;
});
if (syntaxFailures.length) {
  console.error(`構文エラー: ${syntaxFailures.join(", ")}`);
  process.exit(1);
}

run("git", ["diff", "--check"], "空白エラー");
console.log(`\nサイト全体の検査に成功しました（${tests.length}テスト）。`);
