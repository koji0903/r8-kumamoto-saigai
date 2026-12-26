// 宇土市 被災者支援制度ハンドブック検索ガイドが市公式ハンドブック（令和8年9月24日現在・全69制度）に
// 準拠しているかを検証するテスト。
import assert from "node:assert/strict";
import fs from "node:fs";

const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const exists = file => fs.existsSync(new URL(`../${file}`, import.meta.url));

for (const file of [
  "uto-handbook.html",
  "assets/css/municipalities/uto-handbook.css",
  "assets/js/municipalities/uto-handbook.js",
  "assets/ogp/ogp-uto-handbook.png",
  "sources/official/uto/uto-handbook.txt"
]) {
  assert.ok(exists(file), `${file} が存在しません`);
}

const html = read("uto-handbook.html");
const css = read("assets/css/municipalities/uto-handbook.css");
const js = read("assets/js/municipalities/uto-handbook.js");
const sourceText = read("sources/official/uto/uto-handbook.txt");
const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

// ---- 基本メタ ---------------------------------------------------------------
assert.match(html, /<title>[^<]*被災者支援制度ハンドブック[^<]*<\/title>/, "適切なタイトルが設定されていません");
assert.match(html, /<meta\s+name=["']description["']\s+content=["'][^"']+["']/, "descriptionメタタグが設定されていません");

// ---- 出典 -------------------------------------------------------------------
// 掲載は「令和8年熊本地震」の総合記事（1309/16342）からハンドブック専用記事へ移り、
// PDFのURLも差し替わった。旧URLに戻らないよう、新旧の両方を固定する。
const officialPage = "https://www.city.uto.lg.jp/article/view/1307/17021.html";
const officialPdf = "https://www.city.uto.lg.jp/d?q=adf7492b453e91d293d24054de6633d4.pdf";
assert.ok(html.includes(officialPage), "ハンドブックの現在有効な公式掲載ページへのリンクが必要です");
assert.ok(html.includes(officialPdf), "ハンドブック原本PDFへのリンクが必要です");
for (const retired of [
  "https://www.city.uto.lg.jp/article/view/1309/16342.html",
  "https://www.city.uto.lg.jp/d?q=64a2f70ed8565cbae8ab6cc0030be8e7.pdf"
]) {
  assert.ok(!html.includes(retired), `掲載が終わった ${retired} を参照しないでください`);
}

// 全69カードが原本PDFの該当ページを指していること。
// 版が上がるとページ番号がずれるため、ファイル名の差し替えだけで済ませない歯止め。
const sourcePageLinks = [...html.matchAll(/<a class="uh-source-page" href="([^"]+)#page=(\d+)"/g)];
assert.equal(sourcePageLinks.length, 69, `原本の該当ページへのリンクは69件必要です（現在 ${sourcePageLinks.length} 件）`);
assert.ok(sourcePageLinks.every(m => m[1] === officialPdf), "原本リンクは現行のハンドブックPDFを指す必要があります");
const pdfPages = sourcePageLinks.map(m => Number(m[2]));
assert.deepEqual(pdfPages, [...pdfPages].sort((a, b) => a - b), "原本の該当ページは掲載順に並んでいる必要があります");
assert.equal(pdfPages[0], 6, "最初の制度（り災証明書）は原本p.4＝PDF 6枚目です");
assert.equal(pdfPages.at(-1), 75, "最後の制度（日本司法書士会連合会）は原本p.73＝PDF 75枚目です");
assert.ok(pdfPages.every(p => p >= 6 && p <= 75), "原本の該当ページは本文（PDF 6〜75枚目）の範囲である必要があります");
assert.match(text, /令和8年9月24日現在/, "ハンドブックの基準日（令和8年9月24日現在）の明記が必要です");
assert.match(text, /75ページ/, "原本のページ数の明記が必要です");
assert.equal((sourceText.match(/制度の名称/g) || []).length, 69, "原本抽出テキストに69制度が必要です");

// ---- 制度カードの総数と構造 --------------------------------------------------
const cards = [...html.matchAll(/<article class="uh-card[^"]*"[^>]*>/g)].map(m => m[0]);
assert.equal(cards.length, 69, `制度カードは69件である必要があります（現在 ${cards.length} 件）`);

const ids = [...html.matchAll(/<article class="uh-card[^"]*" id="(p-[^"]+)"/g)].map(m => m[1]);
assert.equal(ids.length, 69, "全カードにidが必要です");
assert.equal(new Set(ids).size, 69, "カードidが重複しています");

// すべてのカードが絞り込み用の属性を持つこと
for (const attr of ["data-cat", "data-type", "data-who", "data-damage", "data-noapply", "data-deadline", "data-search"]) {
  const count = cards.filter(card => card.includes(attr)).length;
  assert.equal(count, 69, `${attr} が全カードに必要です（現在 ${count} 件）`);
}

// ---- 分野ごとの件数（ハンドブックの章立てと一致させる） ----------------------
const catCounts = {
  cert: 2, money: 6, house: 8, life: 3, cash: 4, work: 3,
  tax: 17, private: 3, medical: 5, business: 12, other: 6
};
assert.equal(Object.values(catCounts).reduce((a, b) => a + b, 0), 69, "分野別件数の合計が69になりません");
for (const [cat, expected] of Object.entries(catCounts)) {
  const actual = cards.filter(card => card.includes(`data-cat="${cat}"`)).length;
  assert.equal(actual, expected, `分野 ${cat} は${expected}件である必要があります（現在 ${actual} 件）`);
  assert.ok(html.includes(`id="sec-${cat}"`), `分野 ${cat} のセクションが必要です`);
}

// ---- 被害の程度によらず使える制度が53件（ヒーローの数字と一致させる） --------
const anyDamage = cards.filter(card => card.includes('data-damage="any"')).length;
assert.equal(anyDamage, 53, `判定を問わない制度は53件である必要があります（現在 ${anyDamage} 件）`);
assert.match(text, /53\s*件/, "判定を問わず使える制度数（53件）の明記が必要です");
assert.match(text, /69\s*件|全69/, "収録制度数（69件）の明記が必要です");

// ---- 申請不要の制度は2件（市税等の減免・介護保険料の減免） -------------------
const noapply = cards.filter(card => card.includes('data-noapply="1"')).length;
assert.equal(noapply, 2, `申請不要の制度は2件である必要があります（現在 ${noapply} 件）`);
assert.ok(html.includes('id="p-shizei"') && html.includes('id="p-kaigo-hokenryo"'), "申請不要の2制度が必要です");

// ---- 期限のある制度 ---------------------------------------------------------
const withDeadline = cards.filter(card => card.includes('data-deadline="1"')).length;
assert.equal(withDeadline, 11, `期限があり受付中の制度は11件である必要があります（現在 ${withDeadline} 件。期限経過の1件を除く）`);
// 持続化補助金は第3次公募（公募要領第5版：確認書2月5日・申請2月12日）、建設型仮設は第4回募集（1月8日必着）へ更新（2026年12月27日確認）
for (const d of ["9月30日", "11月27日", "2月5日", "2月12日", "1月8日", "2027年3月17日", "12月28日"]) {
  assert.ok(text.includes(d), `期限「${d}」の記載が必要です`);
}
assert.match(text, /11月27日（金）/, "住家の緊急修理の延長期限は令和8年11月27日（金）と表示する必要があります");
assert.ok(!text.includes("修理期間 令和8年10月27日"), "住家の緊急修理の旧期限を表示しないでください");

// ---- 主要制度の金額（ハンドブック記載どおり） --------------------------------
const amounts = [
  ["被災者生活再建支援金", "最大100万円"],
  ["被災者生活再建支援金（加算）", "最大200万円"],
  ["災害弔慰金", "500万円"],
  ["災害障害見舞金", "250万円"],
  ["災害援護資金", "350万円"],
  ["住家の緊急修理", "56,400円"],
  ["住宅の応急修理", "757,000円"],
  ["住宅の応急修理（準半壊）", "367,000円"],
  ["みなし仮設（1人）", "5.5万円"],
  ["緊急小口資金", "10万円"],
  ["持続化補助金（直接被害）", "200万円"],
  ["営農再開支援事業", "9/10"]
];
for (const [label, value] of amounts) {
  assert.ok(text.includes(value), `${label} の金額「${value}」の記載が必要です`);
}

// ---- 主要な連絡先 -----------------------------------------------------------
for (const tel of [
  "0964-27-6647", // 復興支援室
  "0964-27-3317", // 福祉課 福祉政策係
  "0964-27-3313", // 税務課 市民税係
  "0964-27-3332", // 都市整備課 建築住宅係
  "0964-23-3756", // 社協・災害ボランティアセンター
  "0964-22-5555", // 宇土市商工会
  "0964-27-3325", // 農林政策課 農林振興係
  "0964-27-3312"  // 市民保険課 国保年金係（市の記事で確認した直通番号）
]) {
  assert.ok(text.includes(tel), `電話番号 ${tel} の記載が必要です`);
  assert.ok(html.includes(`tel:${tel.replace(/-/g, "")}`), `${tel} は tel: リンクにする必要があります`);
}

// ハンドブックと市の電話番号一覧で表記が異なる点を明示していること
assert.match(text, /農林施策課/, "ハンドブックの表記（農林施策課）との差異の注記が必要です");
assert.match(text, /農林政策課/, "市の一覧の表記（農林政策課）を採用している旨が必要です");
assert.match(text, /0964-27-6602/, "被害認定調査室の直通番号の記載が必要です");
assert.match(text, /国保年金係/, "市の記事の表記（国保年金係）を採用している旨が必要です");
assert.ok(!html.includes('<li><span>市民保険課 国民年金係</span><a href="tel:0964273311">'),
  "国民年金・医療の窓口にハンドブック掲載ページの旧番号（0964-27-3311）を使わないでください");

// 10月7日の再発行で原本に追記された申請期限
// 11月2日はハンドブック発行時の期限。市が令和9年1月29日へ延長（市公式 1089/16751、2026-12-27確認）
assert.match(text, /申請期限 令和9年（2027年）1月29日（金）/, "災害援護資金の申請期限（令和9年1月29日）の記載が必要です");

// ---- 被災者目線の導線 -------------------------------------------------------
for (const phrase of ["写真", "り災証明書", "被災証明書", "自己判定方式", "土日祝"]) {
  assert.ok(text.includes(phrase), `被災者向けの案内に「${phrase}」が必要です`);
}
assert.ok(!text.includes("ほとんどの制度で必要"), "写真がほとんどの制度で必須と誤認させないでください");
assert.ok(html.includes('id="finder"'), "絞り込みセクションが必要です");
assert.ok(html.includes('id="deadline"'), "期限セクションが必要です");
assert.ok(html.includes('id="directory"'), "担当課の電話番号一覧が必要です");

// ---- 支援者目線・原本照合の導線 ---------------------------------------------
assert.ok(html.includes('id="pathways"'), "困りごと別の入口が必要です");
assert.equal((html.match(/class="uh-quick"/g) || []).length, 8, "困りごと別の入口は8件必要です");
for (const phrase of ["支援者・ご家族の方へ", "本人と一緒に確認する4項目", "本人の同意", "保存・送信されません"]) {
  assert.ok(text.includes(phrase), `支援者向け案内に「${phrase}」が必要です`);
}
// 原本の該当ページへのリンクはHTMLに直接書く（リンク切れ監視とテストの対象にするため）。
// JSは読み上げ用のラベルを足すだけにして、リンク先をJS内に隠さない。
assert.ok(js.includes("uh-source-page"), "各制度から原本の該当ページを開く導線が必要です");
assert.ok(!js.includes("city.uto.lg.jp"), "原本のURLをJSに書かないでください（HTMLに書いて監視対象にする）");
assert.ok(html.includes("ハンドブック p.64〜65"), "原本で2ページにまたがる制度のページ表記が必要です");
assert.ok(js.includes("quickButtons"), "困りごと別入口の絞り込み処理が必要です");
assert.ok(!html.includes('href="uki-einou-saikai.html"'), "宇土市の制度カードから宇城市専用ガイドへ誘導しないでください");

// ---- 絞り込みUIとJS ---------------------------------------------------------
for (const id of ["fDamage", "fCat", "fType", "fWho", "fSearch", "fDeadline", "fNoapply", "fReset", "fCount"]) {
  assert.ok(html.includes(`id="${id}"`), `絞り込み要素 ${id} が必要です`);
  assert.ok(js.includes(id), `JSで ${id} を扱う必要があります`);
}
assert.ok(js.includes("damageMatches"), "り災判定による絞り込みロジックが必要です");
// 入力内容を保存・送信しない
for (const forbidden of ["localStorage", "sessionStorage", "document.cookie", "gtag(", "dataLayer", "fetch("]) {
  assert.ok(!js.includes(forbidden), `${forbidden} で入力内容を保存・送信しないでください`);
}

// ---- アクセシビリティ・印刷・モバイル ---------------------------------------
assert.match(css, /@media print/, "印刷用スタイルが必要です");
assert.match(css, /max-width:\s*768px/, "モバイル用スタイルが必要です");
assert.match(css, /:focus-visible/, "フォーカス表示のスタイルが必要です");
assert.match(html, /aria-live="polite"/, "件数表示にaria-liveが必要です");
assert.match(css, /\.uh-grid\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)/, "制度カードはPCでも1列表示である必要があります");
for (const className of ["uh-card-overview", "uh-card-body", "uh-card-body-title"]) {
  assert.ok(js.includes(className), `カードの要点整理に ${className} が必要です`);
}
for (const category of ["cert", "money", "cash", "house", "life", "private", "work", "business", "tax", "medical", "other"]) {
  assert.match(js, new RegExp(`\\b${category}:`), `分野 ${category} のピクトグラムが必要です`);
}
assert.ok(js.includes("uh-card-pictogram"), "各制度カードに分野別ピクトグラムが必要です");
assert.match(css, /\.uh-card-pictogram\s*\{[\s\S]*?background:\s*var\(--uh-card-accent\)/, "ピクトグラムを分野色で表示する必要があります");
assert.ok(js.includes('classList.add("is-summary-layout")'), "JS適用後に要点整理レイアウトを有効にする必要があります");
assert.match(css, /\.uh-card\.is-summary-layout\s*\{[\s\S]*?display:\s*block/, "カード内部もPCで1列表示にする必要があります");
assert.doesNotMatch(css, /\.uh-card\.is-summary-layout\s*\{[^}]*grid-template-columns:/, "カード内部をPCで2列表示にしないでください");
assert.match(js, /apply\(\);\s*revealFromHash\(\);/, "カード再配置後にページ内リンクの位置を補正する必要があります");
assert.match(css, /\.uh-card-amount::before[\s\S]*?支援内容・金額/, "カード上部で支援内容・金額が分かる見出しが必要です");
assert.match(css, /\.uh-card-target\s*\{[\s\S]*?background:/, "対象者をひと目で確認できる強調表示が必要です");
assert.match(html, /id="backToTopBtn"[^>]+aria-label="ページトップへ戻る"[^>]+hidden/, "ページトップへ戻るボタンが必要です");
assert.match(html, /class="uh-back-to-top-icon"[^>]+viewBox="0 0 24 24"/, "ページトップへ戻るボタンは矢印アイコンで表示する必要があります");
assert.ok(!html.includes("<span>ページトップへ</span>"), "ページトップへ戻るボタンに表示文字を置かないでください");
assert.match(css, /\.uh-back-to-top\s*\{[\s\S]*?width:\s*56px;[\s\S]*?height:\s*56px;[\s\S]*?border-radius:\s*50%/, "ページトップへ戻るボタンは丸いアイコンボタンである必要があります");
assert.match(css, /\.uh-back-to-top\s*\{[\s\S]*?position:\s*fixed/, "ページトップへ戻るボタンを画面に固定する必要があります");
assert.match(css, /\.uh-back-to-top\[hidden\]\s*\{\s*display:\s*none/, "未スクロール時はページトップへ戻るボタンを隠す必要があります");
for (const behavior of ["backToTopBtn", "window.scrollY", "window.scrollTo", "prefers-reduced-motion", "passive: true"]) {
  assert.ok(js.includes(behavior), `ページトップへ戻る処理に ${behavior} が必要です`);
}

// ---- サイト内導線 -----------------------------------------------------------
const siteTopics = JSON.parse(read("sources/site-topics.json"));
assert.ok(siteTopics.some(t => t.url === "uto-handbook.html"), "sources/site-topics.json にトピック登録が必要です");

const orgSite = read("org-site.js");
assert.match(orgSite, /'uto-handbook\.html':'[^']+'/, "org-site.js にSEOタイトル登録が必要です");
assert.ok(orgSite.includes("'uto-handbook.html',"), "org-site.js の supportPages への登録が必要です");

const appJs = read("app.js");
assert.ok(appJs.includes("uto-handbook.html"), "app.js の宇土市の支援ページ一覧への登録が必要です");

const disasterHtml = read("disaster.html");
assert.ok(disasterHtml.includes("uto-handbook.html"), "disaster.html からの導線が必要です");

console.log("宇土市 被災者支援制度ハンドブック検索ガイド: 全69制度・11分野・判定53件・期限・申請不要・連絡先・絞り込み・導線 OK");

assert.doesNotMatch(html, /12月17日|yatsushiro-safetynet4.html|11月〜土曜|土日祝も9:00|11月以降、土日祝/);
assert.ok(html.includes('/1114/16441.html') && html.includes('認定日から30日以内'));
assert.ok(html.includes('#認定申請2027年3月17日まで'));
for (const label of ['住まいの相談は市役所1階へ', '条件を減らすか', '住宅修繕・再建支援の相談', 'まず相談したいとき']) {
  const index = html.indexOf(label);
  assert.ok(index >= 0, label);
  const guidance = html.slice(index, index + 500);
  assert.ok(guidance.includes('平日9:00〜12:00／13:00〜16:00') && guidance.includes('市役所は12月29日〜1月3日閉庁'), label);
}

// 無料入浴は令和9年1月から市の「無料入浴証明書」が必須（市公式 1307/16397、12月9日更新）。
// 本人確認書類だけで使えるという案内を残すと、1月に施設で断られる。
{
  const card = html.match(/<article class="uh-card" id="p-nyuyoku"[\s\S]*?<\/article>/)?.[0] || "";
  assert.ok(card.includes("無料入浴証明書") && card.includes("福祉課") && card.includes("/1307/16397.html"), "無料入浴カードに1月からの証明書の案内が必要です");
  assert.doesNotMatch(card, /本人確認書類を持参/, "無料入浴カードに旧運用（本人確認書類のみ）が残っています");
  const bulletinDesk = read("uto-bulletin.html").match(/<aside [^>]*id="current-desk"[\s\S]*?<\/aside>/)?.[0] || "";
  assert.ok(bulletinDesk.includes("無料入浴証明書"), "災害臨時号の現行案内に無料入浴証明書の補足が必要です");
}

// 介護サービス利用料の免除は、厚生労働省の保険者一覧で令和9年2月分まで延長（ハンドブックの基準日時点では11月末まで）
{
  const card = html.match(/<article class="uh-card" id="p-kaigo-riyou"[\s\S]*?<\/article>/)?.[0] || "";
  assert.ok(card.includes("令和9年2月末までのサービス分") && card.includes("mhlw.go.jp"), "介護サービス利用料の免除期間の延長");
  assert.doesNotMatch(card, /#11月末まで/);
  assert.match(html, /href="#p-kaigo-riyou"><span class="uh-dl-date">2027年2月末<\/span>/);
}
