// 全ページのデザイン点検（2026-12）で直した「ページごとに少しずつ違う」崩れが戻らないようにする。
//
//   1. 画面端からの余白は --site-gutter の1つだけ（〜600px:16px、601px〜:20px）。
//      ページごとに 10px・12px・14px・24px と決め打ちしていたため、ヘッダー・パンくず・
//      本文の左端がページによってずれていた。
//   2. auto-fit の最小幅は min(100%, …) で包む。箱が最小幅より細いと、カードが横へはみ出す
//      （320px幅で本部会議の要点カードや制度まとめの凡例が切れていた）。
//   3. 共通の淡色化（illustrated-site）と、濃い背景を前提にした部品が重なって、
//      白地に白・濃色地に濃色で文字が消えていた箇所の逃げ道。
//   4. 旧デザイン（styles.css）の明朝体・両端寄せが、同じクラス名のページへ漏れないこと。
//
// 実ブラウザでの測定は npm run audit:design（Chrome が必要なので preflight には含めない）。
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const css = file => read(file).replace(/\/\*[\s\S]*?\*\//g, "");
const orgCss = css("org-site.css");

// ---- 1. 余白の基準 -------------------------------------------------------------
assert.match(orgCss, /\.organization-site\{--site-gutter:20px\}/, "org-site.css: --site-gutter（601px以上は20px）が必要です");
assert.match(orgCss, /@media\(max-width:600px\)\{\.organization-site\{--site-gutter:var\(--mobile-gutter\)\}\}/,
  "org-site.css: 600px以下の --site-gutter は --mobile-gutter にそろえてください");
assert.match(orgCss, /\.organization-site\{--mobile-gutter:16px\}/, "org-site.css: スマートフォンの端の余白は16pxです");
assert.doesNotMatch(orgCss, /100vw - var\(--org-content\)/,
  "org-site.css: 100vw はスクロールバーの幅を含むため、中央寄せの計算は 100% を使ってください");
// パンくず・更新情報の帯も本文と同じ枠にそろえる
assert.match(orgCss, /\.organization-site \.site-breadcrumb\{padding-inline:max\(var\(--site-gutter\),calc\(\(100% - var\(--org-content\)\)\/2\)\)\}/,
  "org-site.css: パンくずは本文と同じ左端にそろえてください");
assert.match(orgCss, /\.organization-site \.site-breadcrumb ol\{width:100%;/, "org-site.css: 短いパンくずが中央に寄らないよう ol を全幅にしてください");
assert.match(orgCss, /\.organization-site \.org-freshness-inner\{[^}]*width:min\(calc\(100% - \(var\(--site-gutter\) \* 2\)\),var\(--org-content\)\)/,
  "org-site.css: 更新情報の帯も本文と同じ幅にしてください");
assert.match(orgCss, /\.organization-site \.org-menu-toggle b\{white-space:nowrap\}/, "org-site.css: 「メニュー」の文字が折り返さないようにしてください");

// ページ固有の外枠は、端の余白を決め打ちせず --site-gutter を使う
const SHELLS = [
  ["assets/css/municipalities/hikawa-support.css", ".hk-shell"],
  ["assets/css/municipalities/kumamoto-support.css", ".kms-shell"],
  ["assets/css/municipalities/yatsushiro-support.css", ".ys-shell"],
  ["assets/css/pages/municipality-support-compare.css", ".compare-shell"],
  ["assets/css/pages/risai-certificate.css", ".risai-shell"],
  ["assets/css/pages/reconstruction-health-care.css", ".health-shell"],
  ["assets/css/pages/reconstruction-documents.css", ".documents-shell"],
  ["assets/css/pages/reconstruction-money.css", ".money-shell"],
  ["assets/css/pages/reconstruction.css", ".rebuild-shell"],
  ["public-services.css", ".uto-services-shell"],
  ["assets/css/municipalities/uto-public-services.css", ".uto-services-shell"],
  ["assets/css/municipalities/uto-support.css", ".uto-sup-shell"],
  ["assets/css/municipalities/hikawa-living-support.css", ".uto-sup-shell"],
  ["assets/css/municipalities/kumamoto-living-support.css", ".uto-sup-shell"],
  ["assets/css/municipalities/uki-living-support.css", ".uto-sup-shell"],
  ["assets/css/municipalities/yatsushiro-living-support.css", ".uto-sup-shell"]
];
for (const [file, selector] of SHELLS) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const blocks = [...css(file).matchAll(new RegExp(`(?:^|[}\\s,])${escaped}\\s*\\{([^}]*)\\}`, "g"))].map(match => match[1]);
  assert.ok(blocks.length, `${file}: ${selector} の定義が見つかりません`);
  assert.ok(blocks.some(body => body.includes("var(--site-gutter")), `${file}: ${selector} の端の余白は --site-gutter を使ってください`);
  for (const body of blocks) {
    assert.doesNotMatch(body, /calc\(100%\s*-\s*\d+px\)|100%\s*-\s*\d+px\s*,|padding(?:-inline)?:\s*(?:\d+(?:px)?\s+)?(?:10|12|14)px\b/,
      `${file}: ${selector} に端の余白の決め打ち（${body.trim().slice(0, 60)}）が残っています`);
  }
}

// ---- 2. auto-fit の最小幅 -------------------------------------------------------
const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "--", "*.css", "*.html"], { encoding: "utf8" })
  .split("\n").filter(file => file && !file.startsWith("vendor/") && fs.existsSync(file));
const unguarded = [];
for (const file of files) {
  for (const match of read(file).matchAll(/repeat\(\s*auto-(?:fit|fill)\s*,\s*minmax\(\s*(\d+)px\s*,/g)) {
    if (Number(match[1]) >= 200) unguarded.push(`${file}: ${match[0]}`);
  }
}
assert.deepEqual(unguarded, [],
  `auto-fit/auto-fill の最小幅は minmax(min(100%, 280px), 1fr) のように包んでください（細い箱でカードが横にはみ出します）:\n${unguarded.join("\n")}`);

// ---- 3. 地色と同色で消える文字の逃げ道 -------------------------------------------
for (const [file, rule, why] of [
  ["org-site.css", /\.organization-site \.home-principle-v2 \.kicker\{background:rgba\(255,255,255,\.12\);/, "トップの「OUR PRINCIPLE」ラベル（濃色帯）"],
  ["org-site.css", /\.organization-site \.th-hero \.kicker\{background:rgba\(255,255,255,\.14\);/, "仮設住宅ページのヒーローのラベル"],
  ["org-site.css", /\.organization-site \.th-hero p:not\(\.kicker\)\{color:rgba\(255,255,255,\.92\)\}/, "仮設住宅ページのヒーロー本文"],
  ["org-site.css", /\.illustrated-site \.latest-panel\{color:#17231f\}/, "災害情報ポータルの最新報告パネル（白地になる）の数値"],
  ["org-site.css", /\.illustrated-site \.period-filter-btn:not\(\.is-active\):not\(:hover\)\{/, "日々の記録の時期ボタン（白地になる）"],
  ["org-site.css", /\.illustrated-site \.dark \.archive-row i\{color:#b4441f\}/, "議事録一覧（白いカードになる）の「PDFを開く」"],
  ["assets/css/pages/risai-certificate.css", /\.organization-site \.large-copy\.dark\{background:none;/, "り災証明ページの問い合わせ窓口の説明文（共通の .dark と重なる）"],
  ["assets/css/municipalities/uki-support.css", /\.hk-contact-grid article\{[^}]*background:#1a4e46;/, "宇城市ガイドの制度別連絡先（濃色セクション）"],
  ["assets/css/municipalities/yatsushiro-loan.css", /\.loan-page \.source-alert > a \{[^}]*background: #c2410c; color: #fff;/, "八代市災害援護資金ページの注意枠のボタン（スマートフォン）"],
  ["org-site.css", /\.organization-site \.th-kumamoto-note p:not\(\.kicker\)\{color:#d7e7e4\}/, "仮設住宅ページの熊本市の囲み（濃色）の本文"],
  ["org-site.css", /\.illustrated-site \.minutes-picker button\.active :is\(time,small\)\{color:#dff3ee\}/, "議事録ページで選択中の回ボタンの日付"],
  ["org-site.css", /\.page-municipalities \.municipality-detail>header \.municipality-detail-active-pill\{color:#064e46\}/, "自治体別ページの「表示中」バッジ"],
  ["assets/css/municipalities/kumamoto-support.css", /\.organization-site \.kms-callout p\{color:#d7e7e4\}/, "熊本市ガイドのコールセンター案内（濃色）の本文"],
  ["org-site.css", /\.th-schedule-bar\.done\{background:#ad5f00\}/, "仮設住宅ページの工程バー（入居済み）の白文字"],
  ["assets/css/pages/official-response-tracks.css", /\.tracks-sources \.tracks-source-label\{color:#17231f\}/, "対応の流れページの出典の節目名（黄系のレーン色）"]
]) {
  assert.match(css(file), rule, `${file}: ${why}を読める色にする指定が必要です（外すと文字が地色と同色になって消えます）`);
}
// 塗りつぶしボタンに、地色と同じ文字色をインラインで書かない
assert.doesNotMatch(read("uto-support.html"), /class="uto-card-link"[^>]*style="[^"]*color:\s*#0f766e/,
  "uto-support.html: .uto-card-link は緑の塗りつぶしなので、文字色を緑にしないでください");

// ---- 4. 旧デザインの漏れ --------------------------------------------------------
assert.match(orgCss, /\.organization-site \.section-title,\.organization-site \.section-head h2\{font-family:inherit\}/,
  "org-site.css: 旧デザインの .section-title / .section-head h2 の明朝体をサイト共通の書体に戻してください");
assert.match(css("assets/css/pages/risai-certificate.css"), /\.section-head\{[^}]*justify-content:flex-start/,
  "risai-certificate.css: 章番号と見出しが両端に離れないよう justify-content:flex-start にしてください");
// styles.css を読まないページでも「本文へ移動」はフォーカス時だけ表示する
assert.match(orgCss, /\.organization-site \.skip\{position:absolute;left:-9999px/, "org-site.css: 本文へ移動リンクの非表示指定が必要です");
// 定義のないクラスで本文の幅を決めない（.container はどこにも定義がなく、左端に張り付いていた）
for (const file of files.filter(name => name.endsWith(".html"))) {
  assert.doesNotMatch(read(file), /<p class="container">/, `${file}: .container は未定義です。.org-crosslink を使ってください`);
}
// 制度ガイドの出典ボックスも他の囲みと同じ左右余白にする（全幅のまま画面端に接していた）
assert.match(orgCss, /\.page-guide \.guide-source\{margin:0 max\(7vw,32px\) 72px\}/, "org-site.css: guide.html の出典ボックスに左右の余白が必要です");
// 他ページの表から借りた見出し（対象判定・受付窓口・電話）が、別の表に出ないこと
const gienkinTable = read("gienkin.html").match(/<table class="demolition-table"[\s\S]*?<\/table>/);
assert.ok(gienkinTable, "gienkin.html: 比較表が見つかりません");
const bodyCells = [...gienkinTable[0].matchAll(/<td(?:\s[^>]*)?>/g)].map(match => match[0]);
const rows = (gienkinTable[0].match(/<tbody>[\s\S]*<\/tbody>/)?.[0].match(/<tr>/g) || []).length;
assert.equal(bodyCells.filter(cell => /data-label="/.test(cell)).length, bodyCells.length - rows,
  "gienkin.html: スマートフォンでは列見出しが消えるので、金額のセルには data-label で自治体名を付けてください");
assert.match(css("demolition.css"), /\.demolition-table td\[data-label\]::before \{ content: attr\(data-label\)/,
  "demolition.css: data-label のある表は、その見出しを表示してください");

console.log(`デザインの一貫性: 端の余白（共通枠・ページ枠${SHELLS.length}件）/ auto-fit の最小幅（${files.length}ファイル）/ 地色と同色の文字の防止 / 旧デザインの漏れ OK`);
