// ファイル配置のルールを守らせる（docs/SITE_ARCHITECTURE.md「ファイル配置ルール」）。
//
// ルート直下は公開URLを持つHTMLと、複数ページで共有するCSS/JSだけを置く。
// 1ページ専用のCSS/JSは assets/css/pages/ ・ assets/js/pages/（自治体別は municipalities/）へ。
// ルートに置くと、どのページの部品なのか・消してよいのかが分からなくなる。
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";

const rootFiles = readdirSync(".").filter(name => statSync(name).isFile());

// ---- 1. ルート直下のCSS/JSは共有ファイルだけ ---------------------------------
// 追加する場合は、本当に複数ページで共有するかを確かめてからここへ足す。
const SHARED_ROOT_ASSETS = new Set([
  // 全ページ共通の基盤
  "styles.css", "design-system.css", "org-site.css", "visual-guide.css", "org-site.js", "visual-guide.js",
  "site-search.css", "site-search.js", "app.js",
  // 生成データ（tools/fetch-municipality-updates.mjs, scripts/build-site-phase.mjs が書き出す）
  "municipality-updates.js", "site-phase.js",
  // 複数ページで共有する機能部品
  "hq.js", "municipality-hq.css", "municipality-hq.js",
  "municipality-categories.css", "municipality-dashboard.css",
  "municipality-nav.css", "municipality-official-nav.js",
  "official-timeline.css", "public-services.css", "support-map-links.css",
  "demolition.css", "demolition-checker.js",
]);
const rootAssets = rootFiles.filter(name => /\.(?:css|js|mjs)$/.test(name));
for (const name of rootAssets) {
  assert.ok(SHARED_ROOT_ASSETS.has(name),
    `${name}: ルート直下に新しいCSS/JSを置かないでください。1ページ専用なら assets/css/pages/ か assets/js/pages/ へ（共有ファイルなら scripts/test-file-layout.mjs の一覧へ追加）`);
}
for (const name of SHARED_ROOT_ASSETS) {
  assert.ok(existsSync(name), `${name}: 共有ファイル一覧にありますが存在しません。一覧から外してください`);
}

// ---- 2. styles.css の @import 先は assets/css/base/ ---------------------------
const styles = readFileSync("styles.css", "utf8");
for (const [, target] of styles.matchAll(/@import url\("([^"?]+)/g)) {
  if (/^https?:/.test(target)) continue;
  assert.ok(existsSync(target), `styles.css: @import 先 ${target} がありません`);
  assert.ok(target === "design-system.css" || target.startsWith("assets/css/base/"),
    `styles.css: 部品CSS ${target} は assets/css/base/ に置いてください`);
}

// ---- 3. tools/legacy/ は通常の生成・検査から呼ばない ---------------------------
// 過去の版の反映に使った記録用スクリプト。呼ぶと現行ページを古い版で上書きする。
const callers = [
  "package.json", "tools/validate-site.mjs",
  ...readdirSync(".github/workflows").map(name => `.github/workflows/${name}`),
];
for (const file of callers) {
  const text = readFileSync(file, "utf8")
    // validate-site.yml の Python 構文検査（py_compile）だけは許可する
    .replace(/python -m py_compile[\s\S]*?(?=\n\s*python - <<)/g, "");
  assert.ok(!text.includes("tools/legacy/"), `${file}: tools/legacy/ のスクリプトを呼ばないでください`);
}
assert.ok(existsSync("tools/legacy/README.md"), "tools/legacy/README.md（記録用スクリプトの説明）がありません");

// ---- 4. docs/ 直下は運営の基本文書だけ ----------------------------------------
// テーマ別の設計書・監査記録はサブフォルダへ（docs/README.md に索引）。
const DOCS_TOP = new Set([
  "README.md", "SITE_ARCHITECTURE.md", "CONTENT_MANAGEMENT.md", "DESIGN_SYSTEM.md",
  "MAINTENANCE.md", "RELEASE_CHECKLIST.md", "design-system.md",
]);
for (const name of readdirSync("docs")) {
  if (statSync(`docs/${name}`).isDirectory()) continue;
  assert.ok(DOCS_TOP.has(name),
    `docs/${name}: docs/ 直下には基本文書だけを置きます。reconstruction/ ・ my-recovery/ ・ archive/ などへ移し、docs/README.md の索引に追加してください`);
}
const docsIndex = readFileSync("docs/README.md", "utf8");
for (const dir of readdirSync("docs").filter(name => statSync(`docs/${name}`).isDirectory())) {
  assert.ok(docsIndex.includes(`${dir}/`), `docs/README.md: ${dir}/ の説明がありません`);
}

// ---- 5. JavaScript が後から読み込むCSS/JSのパスが実在すること -------------------
// HTMLのリンク検査では見えない。assets/ へ移した際に、JS内の動的読み込みだけ旧パスのまま
// 残り、本番で相談メモが読み込まれていなかった（2026-12-25 に audit-mobile-layout で検出）。
const jsFiles = [
  ...rootFiles.filter(name => /\.m?js$/.test(name)),
  ...["assets/js/pages", "assets/js/municipalities", "assets/js/recovery"].flatMap(dir =>
    existsSync(dir) ? readdirSync(dir).filter(name => /\.m?js$/.test(name)).map(name => `${dir}/${name}`) : []),
];
let dynamicRefs = 0;
for (const file of jsFiles) {
  const code = readFileSync(file, "utf8");
  for (const [, target] of code.matchAll(/\.(?:href|src)\s*=\s*["']([^"'$]+?\.(?:css|m?js))(?:\?[^"']*)?["']/g)) {
    if (/^(?:https?:)?\/\//.test(target)) continue;
    dynamicRefs++;
    assert.ok(existsSync(target.replace(/^\//, "")), `${file}: 動的に読み込む ${target} が存在しません（ファイルを移した場合は読み込み側のパスも直してください）`);
  }
  for (const [, target] of code.matchAll(/\[(?:href|src)\^=["']([^"']+?\.(?:css|m?js))["']\]/g)) {
    assert.ok(existsSync(target), `${file}: 読み込み済み判定のセレクタが存在しないパス ${target} を見ています`);
  }
}

console.log(`ファイル配置: ルート共有CSS/JS ${rootAssets.length}件・docs直下 ${DOCS_TOP.size}件・JSの動的読み込み ${dynamicRefs}件の参照先 OK`);
