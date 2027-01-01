import assert from "node:assert/strict";
import fs from "node:fs";

const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const html = read("uki-support.html");
const css = read("assets/css/municipalities/uki-support.css");
const app = read("app.js");
const reconstruction = read("reconstruction.html");
const reconstructionJs = read("assets/js/pages/reconstruction.js");
const orgSiteJs = read("org-site.js");
const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

assert.match(html, /<title>[^<]+<\/title>/);
assert.match(html, /<meta name="description" content="[^"]+">/);
assert.match(text, /令和8年12月21日現在/);
assert.match(text, /内容は変更される場合/);
assert.match(text, /宇城市公式PDFの内容を、要点が見つかる形に再構成/);
assert.match(text, /支援制度等一覧/);
assert.match(text, /各種制度の概要/);
assert.doesNotMatch(html, /スマホで分かりやすく/);
assert.match(text, /対象可否を独自に判定するものではありません/);

for (const id of ["guide-map", "quick-damage", "first-steps", "damage-guide", "housing", "money", "daily-life", "cleanup", "contacts", "official-sources"]) {
  assert.ok(html.includes(`id="${id}"`), `${id} の章がありません`);
}
for (const title of ["罹災証明書", "被災者生活再建支援金", "被災住宅の緊急修理", "被災住宅の応急修理", "賃貸型応急住宅", "建設型応急住宅", "公費解体", "災害ごみ仮置場", "医療費の窓口負担", "介護サービス利用料"]) {
  assert.ok(text.includes(title), `${title} がありません`);
}
for (const warning of ["工事契約・支払い・解体の前に相談してください", "準備中", "罹災証明書の提示は不要", "食費・居住費は対象外"]) {
  assert.ok(text.includes(warning), `重要な注意「${warning}」がありません`);
}
assert.equal((html.match(/<ol class="uki-all-menus">[\s\S]*?<\/ol>/)?.[0].match(/<li>/g) || []).length, 48, "12月21日時点の全48メニューを一覧に残す必要があります");
assert.equal((html.match(/<ol class="uki-all-menus">[\s\S]*?<\/ol>/)?.[0].match(/<a href=/g) || []).length, 48, "全48メニューから詳細・関連ページ・窓口へ移動できる必要があります");
const menus = html.match(/<ol class="uki-all-menus">[\s\S]*?<\/ol>/)[0];
assert.match(menus, /公費解体ごみの受け入れ[\s\S]*仮置場の特別開場/);
assert.doesNotMatch(menus, /建設型応急住宅/);
for (const currentMenu of ["義援金の配分", "被災農業者向け利子補給補助金", "井戸等の応急修理", "水道料金・下水道使用料等の減免", "保育料の減免", "電気料金等の特別措置"]) {
  assert.ok(html.includes(currentMenu), `12月21日時点の公式メニューがありません: ${currentMenu}`);
}
assert.match(html, /エアコン、テレビ、冷蔵庫・冷凍庫、洗濯機・乾燥機[^\n]*宇城クリーンセンターグラウンド/);
assert.match(html, /布団、ソファ[^\n]*小型家電[^\n]*稲川グラウンド/);
for (const term of ["/toppage/important/2663357", "新規受付は2027年1月29日", "罹災証明（住家）の一次調査申請", "被災証明（非住家）の一次調査申請", "罹災届出証明書の交付申請", "12月29日〜1月3日", "2027年2月1日（月）以降も、建物内部などの調査や証明書の再発行", "2次調査はオンライン申請できません"]) {
  assert.ok(html.includes(term), term);
}
assert.match(text, /12月から平日のみ/, "罹災証明等の平日受付条件を反映してください");
assert.ok(html.includes("/kurashi/sonota_kurashi/2515854"), "罹災証明等の現行公式ページへ直接リンクしてください");
assert.ok(!html.includes('id="obstacle-removal"'), "現行公式目次から外れた障害物除去を受付中の独立制度として残さないでください");
assert.ok((html.match(/href="tel:/g) || []).length >= 16, "電話リンクが不足しています");
assert.ok((html.match(/city\.uki\.kumamoto\.jp/g) || []).length >= 13, "宇城市の個別制度ページと2つのPDFへのリンクが必要です");
for (const damage of ["全壊", "大規模半壊", "中規模半壊", "半壊", "準半壊", "一部損壊"]) assert.ok(text.includes(damage), `${damage} の判定案内がありません`);
for (const id of ["damage-full", "damage-large", "damage-middle", "damage-half", "damage-semi", "damage-minor"]) assert.ok(html.includes(`id="${id}"`), `${id} のスマホ向け判定カードがありません`);
for (const amount of ["56,400円", "757,000円", "367,000円", "300万円", "令和9年8月27日", "令和11年8月27日", "令和9年2月1日"]) assert.ok(text.includes(amount), `${amount} の金額・期限情報がありません`);
for (const document of ["施工前写真", "修理見積書", "マニフェスト", "罹災証明書の写し", "本人確認書類"]) assert.ok(text.includes(document), `${document} の必要書類案内がありません`);
assert.equal((html.match(/class="uki-damage-table"/g) || []).length, 1, "被害判定別比較表が必要です");
assert.ok((html.match(/class="uki-official-link"/g) || []).length >= 10, "制度別の公式リンクが不足しています");
assert.match(app, /selectedMunicipality==="宇城市"[\s\S]*uki-support\.html/);
assert.match(reconstruction, /rebuild-uki-entry[\s\S]*uki-support\.html/);
assert.match(reconstructionJs, /slug==="uki"[\s\S]*rebuild-uki-entry/);
assert.match(orgSiteJs, /document\.querySelector\(['"]\.site-footer['"]\)/, "制度カードの footer をサイト全体のフッターとして上書きしないでください");
assert.doesNotMatch(orgSiteJs, /document\.querySelector\(['"]footer['"]\)/, "フッターは .site-footer に限定してください");
assert.match(css, /@media\(max-width:760px\)/);
assert.match(css, /@media\(max-width:760px\)[\s\S]*\.uki-table-scroll\{display:none\}/, "スマホでは横長表より判定カードを優先してください");
assert.match(css, /@media print/);
assert.match(css, /\.uki-detail-stack footer\{[^}]*background:transparent[^}]*color:inherit/, "制度カードの連絡先にサイトフッターの暗色背景を適用しないでください");
assert.match(css, /\.uki-detail-stack footer>a\{[^}]*margin:0/, "制度カードの連絡先を右端に押し出さないでください");
assert.match(css, /\.uki-support-page \.hk-sources\{[^}]*padding:72px 0 88px/, "公式資料セクションの上下に余白が必要です");
assert.doesNotMatch(`${html}\n${css}`, /localStorage|sessionStorage|document\.cookie|fetch\(/);

const pages = fs.readdirSync(new URL("..", import.meta.url)).filter(file => file.endsWith(".html"));
const inbound = pages.filter(page => page !== "uki-support.html" && read(page).includes('href="uki-support.html'));
assert.ok(inbound.length >= 1, "別ページから宇城市支援ガイドへ到達できません");

console.log(`宇城市 被災者支援制度ガイド: 48メニュー / 6判定 / 個別公式リンク${(html.match(/class="uki-official-link"/g) || []).length}件 / 電話${(html.match(/href="tel:/g) || []).length}件 / 導線${inbound.length}ページ OK`);
