#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";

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
  run("node", ["tools/build-seo.mjs"], "SEO・サイト内検索の生成");
}
run("node", ["tools/build-priority-support.mjs", "--check"], "5市町支援制度まとめ生成物");
run("node", ["tools/build-home-topics.mjs", "--check"], "トップページトピックス生成物");
run("node", ["tools/build-demolition.mjs", "--check"], "公費解体ダッシュボード生成物");
run("node", ["tools/build-temporary-housing.mjs", "--check"], "仮設住宅ガイド生成物");
run("node", ["tools/build-risai-certificate.mjs", "--check"], "り災証明書ガイド生成物");
run("node", ["tools/build-public-services-noscript.mjs", "--check"], "公的施設マップ noscript 静的一覧生成物");
run("node", ["tools/build-seo.mjs", "--check"], "SEO生成物");
run("node", ["tools/check-data.mjs"], "HTML・災害データ");
run("node", ["scripts/build-site-phase.mjs", "--check"], "サイト局面");

// test-* を自動発見し、テスト追加時のWorkflow登録漏れを防ぐ。
const tests = readdirSync("scripts")
  .filter(file => /^test-.*\.(?:mjs|js)$/.test(file))
  .sort();
for (const test of tests) run("node", [`scripts/${test}`], test);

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
