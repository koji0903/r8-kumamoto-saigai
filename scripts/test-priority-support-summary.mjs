import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closeExpiredCells, isPastLastDay } from "../assets/js/pages/priority-support-closing.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const htmlPath = path.join(root, "priority-support-summary.html");
const cssPath = path.join(root, "assets/css/pages/priority-support-summary.css");
const jsPath = path.join(root, "assets/js/pages/priority-support-summary.js");
const ogpPath = path.join(root, "assets/ogp/ogp-priority-support.png");

// 1. ファイル実体の存在確認
assert.ok(fs.existsSync(htmlPath), "priority-support-summary.html が存在しません");
assert.ok(fs.existsSync(cssPath), "priority-support-summary.css が存在しません");
assert.ok(fs.existsSync(jsPath), "priority-support-summary.js が存在しません");
assert.ok(fs.existsSync(ogpPath), "ogp-priority-support.png が存在しません");

const html = fs.readFileSync(htmlPath, "utf8");

// 2. 基本メタタグ・SEO検証
assert.match(html, /<title>.*熊本市・宇土市・宇城市・氷川町・八代市.*災害支援制度のまとめ・比較.*<\/title>/, "適切なtitleがありません");
assert.match(html, /<meta\s+name="description"\s+content="[^"]+">/, "descriptionがありません");
assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/www\.yokatainet\.jp\/priority-support-summary\.html">/, "canonicalが正しくありません");
assert.match(html, /<meta\s+property="og:image"\s+content="https:\/\/www\.yokatainet\.jp\/assets\/ogp\/ogp-priority-support\.png">/, "OGP画像指定が一致しません");

// 3. 5自治体の網羅確認
const MUNICIPALITIES = ["熊本市", "宇土市", "宇城市", "氷川町", "八代市"];
for (const muni of MUNICIPALITIES) {
  assert.ok(html.includes(muni), `${muni} の記述がHTML内に見つかりません`);
}

// 4. 全20制度の存在確認（data-program属性）
const EXPECTED_PROGRAMS = [
  "rebuild",
  "repair",
  "rental-housing",
  "const-housing",
  "demolition",
  "emergency-repair",
  "disaster-loan",
  "emergency-small-loan",
  "condolence",
  "local-condolence",
  "insurance-reduction",
  "medical-exemption",
  "tax-reduction",
  "water-reduction",
  "waste",
  "well-septic",
  "hotel-bath",
  "certificate",
  "jizokuka",
  "agriculture"
];

assert.equal(EXPECTED_PROGRAMS.length, 20, "20制度が定義されていること");
for (const prog of EXPECTED_PROGRAMS) {
  assert.match(html, new RegExp(`data-program="${prog}"`), `マトリクス表に制度 ${prog} の行がありません`);
  assert.match(html, new RegExp(`id="card-${prog}"`), `詳細カードに制度 ${prog} がありません`);
}

// 5. 4つのステータスバッジの利用確認
const loanRow = html.match(/<tr data-program="emergency-small-loan">[\s\S]*?<\/tr>/)?.[0];
const loanCard = html.match(/id="card-emergency-small-loan"[\s\S]*?<\/article>/)?.[0];
for (const [section, count] of [[loanRow, 5], [loanCard, 6]]) {
  assert.ok(section);
  assert.equal(section.match(/status-closed">受付終了/g)?.length, count);
  assert.doesNotMatch(section, /公式で受付中|0964-23-3776/);
  assert.match(section, /2026年10月30日/);
  assert.match(section, /0964-23-3756/);
}
assert.match(loanCard, /href="#card-disaster-loan"/);
for (const section of [html.match(/<tr data-program="disaster-loan">[\s\S]*?<\/tr>/)?.[0],
  html.match(/id="card-disaster-loan"[\s\S]*?<\/article>/)?.[0]]) {
  assert.match(section, /2027年1月29日まで。被害状況・所得などの要件あり/);
}

const STATUS_BADGES = ["status-guide", "status-active", "status-pending", "status-closed", "status-na"];
for (const badge of STATUS_BADGES) {
  assert.match(html, new RegExp(`class="[^"]*${badge}[^"]*"`), `ステータスバッジ ${badge} がHTML内で使用されていません`);
}

// 6. サイト内特設ガイドへのリンク切れ確認
const INTERNAL_GUIDE_LINKS = [
  "yatsushiro-support.html#rebuild",
  "uto-repair.html",
  "uto-housing.html",
  "hikawa-demolition.html",
  "yatsushiro-loan.html",
  "uto-waste.html",
  "risai-certificate.html",
  "uto-jizokuka.html",
  "kumamoto-support.html",
  "uki-support.html",
  "hikawa-support.html",
  "yatsushiro-support.html"
];

for (const link of INTERNAL_GUIDE_LINKS) {
  assert.ok(html.includes(link), `サイト内特設リンク ${link} が priority-support-summary.html に含まれていません`);
  const [filePart, hashPart] = link.split("#");
  const targetFile = path.join(root, filePart);
  assert.ok(fs.existsSync(targetFile), `リンク先 ${filePart} がファイルシステムに存在しません`);
  if (hashPart) {
    const targetHtml = fs.readFileSync(targetFile, "utf8");
    assert.ok(
      targetHtml.includes(`id="${hashPart}"`) || targetHtml.includes(`id='${hashPart}'`),
      `リンク先アンカー ${link} が対象HTML内に存在しません`
    );
  }
}

// 7. 5市町の総合問い合わせ先カードの確認
assert.match(html, /<h3>熊本市<\/h3>/, "熊本市の窓口カードがありません");
assert.match(html, /<h3>宇土市<\/h3>/, "宇土市の窓口カードがありません");
assert.match(html, /<h3>宇城市<\/h3>/, "宇城市の窓口カードがありません");
assert.match(html, /<h3>氷川町<\/h3>/, "氷川町の窓口カードがありません");
assert.match(html, /<h3>八代市<\/h3>/, "八代市の窓口カードがありません");

// 8. データマスター sources/priority-support-matrix.json との整合性検査
const matrixPath = path.join(root, "sources", "priority-support-matrix.json");
assert.ok(fs.existsSync(matrixPath), "sources/priority-support-matrix.json が存在しません");
const matrixData = JSON.parse(fs.readFileSync(matrixPath, "utf8"));
assert.ok(Array.isArray(matrixData.programs), "matrixData.programs が配列ではありません");
assert.equal(matrixData.programs.length, 20, "20制度が定義されていること");

const MUNI_KEYS = {
  "熊本市": "kumamoto",
  "宇土市": "uto",
  "宇城市": "uki",
  "氷川町": "hikawa",
  "八代市": "yatsushiro"
};

// 井戸支援：熊本市は令和8年12月25日で申込終了（市公式 kiji00372691、延長なし）。
// ほかの4市町は公式受付中（八代市は原因調査が終了し、修理・掘り直しの支援が継続）
const wellProg = matrixData.programs.find(p => p.id === "well-septic");
assert.ok(wellProg, "well-septic が存在しません");
for (const [name, key] of Object.entries(MUNI_KEYS)) {
  const expected = key === "kumamoto" ? "closed" : "active";
  assert.equal(wellProg.data[key]?.status, expected, `well-septic の ${name} は ${expected} である必要があります`);
}
assert.match(wellProg.data.kumamoto.desc, /12月25日で終了/);

// 八代市・宇土市の税減免は受付中であること
const taxProg = matrixData.programs.find(p => p.id === "tax-reduction");
assert.ok(taxProg, "tax-reduction が存在しません");
assert.equal(taxProg.data["yatsushiro"]?.status, "active", "八代市の税減免は受付中 (active) である必要があります");
assert.equal(taxProg.data["uto"]?.status, "active", "宇土市の税減免は受付中 (active) である必要があります");


// 9. 受付を終えた制度を「公式で受付中」と表示しない（2026年12月25日 各市町ガイドと照合）
//    各市町の特設ガイド（公式資料の版・基準日を明記）に終了・締切が書かれている制度
const statusOf = (id, key) => matrixData.programs.find(p => p.id === id)?.data[key]?.status;
for (const key of ["kumamoto", "uto", "uki"]) {
  assert.equal(statusOf("emergency-repair", key), "closed", `住家の緊急修理（${key}）は申込受付を終了しています`);
}
// 氷川町の受付と八代市の完了報告は2026年12月27日が最終日。当日に「受付終了」と出さない
assert.equal(statusOf("emergency-repair", "hikawa"), "active");
assert.equal(statusOf("emergency-repair", "yatsushiro"), "report", "八代市は新規申込が終了し、完了報告だけを受付");
for (const key of ["hikawa", "yatsushiro"]) {
  assert.equal(matrixData.programs.find(p => p.id === "emergency-repair").data[key].lastDay, "2026-12-27");
}
const emergencyRepairRow = html.match(/<tr data-program="emergency-repair">[\s\S]*?<\/tr>/)?.[0];
assert.ok(emergencyRepairRow);
assert.equal(emergencyRepairRow.match(/公式で受付中/g)?.length, 1, "住家の緊急修理で「公式で受付中」は氷川町だけです");
assert.equal(statusOf("const-housing", "kumamoto"), "closed", "熊本市の建設型応急住宅は第10版で受付終了");
assert.equal(statusOf("const-housing", "uki"), "closed", "宇城市の建設型応急住宅は11月30日で受付終了");
assert.equal(statusOf("const-housing", "hikawa"), "closed", "氷川町の建設型応急住宅2次募集は12月18日で締切");
assert.equal(statusOf("hotel-bath", "kumamoto"), "closed", "熊本市の宿泊支援（9/25終了）・無料入浴支援（第10版で終了）");
// 受付中の欄に終了の記載だけがある状態（データの更新漏れ）を防ぐ。続いている部分があれば「継続」「まで」等を併記する
for (const program of matrixData.programs) {
  for (const [key, cell] of Object.entries(program.data)) {
    if (!["active", "guide"].includes(cell.status)) continue;
    if (/受付終了|で終了|で締切|締切済/.test(cell.desc)) {
      assert.match(cell.desc, /継続|まで|受付中|減免|無料回収/, `${program.id}（${key}）は受付中の表示ですが、説明に終了・締切だけが書かれています: ${cell.desc}`);
    }
  }
}

// 10. 電話で相談したい方の入口（利用シナリオ：スマートフォンに不慣れな高齢の方）
const contactsSection = html.match(/<section id="contacts" class="summary-contacts-section"[\s\S]*?<\/section>/)?.[0];
assert.ok(contactsSection, "窓口一覧に #contacts の位置がありません（トップページ・被災された方へページから直接移動します）");
assert.ok((contactsSection.match(/href="tel:/g) || []).length >= 5, "窓口一覧に5市町の電話リンクがありません");
assert.match(html, /class="summary-call-jump" href="#contacts"/, "ページ冒頭に窓口一覧へ移動するボタンがありません");
for (const file of ["index.html", "affected.html"]) {
  const page = fs.readFileSync(path.join(root, file), "utf8");
  assert.match(page, /href="priority-support-summary\.html#contacts"/, `${file} から電話相談窓口への入口がありません`);
}
// 年末年始（令和8年12月29日〜令和9年1月3日）の休み。5市町とも公式の記載に基づいて窓口一覧に表示する
// （熊本市：公式窓口案内の受付時間、宇土市：広報うと12月号、宇城市：関連情報、氷川町：年末年始の休館情報、八代市：ガイドブック第12版 p.1）
if (new Date() <= new Date("2027-01-03T23:59:59+09:00")) {
  for (const muni of matrixData.municipalities) {
    assert.match(muni.closure || "", /12月29日/, `${muni.name}の窓口一覧に年末年始の休み（12月29日〜1月3日）が表示されていません`);
  }
}
// 八代市の災害相談窓口は10月28日から平日9:00〜12:00／13:00〜16:00（第12版 p.1・市の窓口案内）
const yatsushiroContact = matrixData.municipalities.find(m => m.key === "yatsushiro");
assert.equal(yatsushiroContact.hours, "平日 9:00〜12:00／13:00〜16:00", "八代市の災害相談窓口の受付時間");
assert.doesNotMatch(fs.readFileSync(path.join(root, "yatsushiro-support.html"), "utf8"), /33-4452<\/a>・平日9時〜17時|会議室D・平日9〜17時|13:00〜17:00）/, "八代市支援ガイドに災害相談窓口の旧受付時間（〜17時）が残っています");
// 災害専用フリーダイヤル（0120-091-110）は11月27日で受付終了（氷川町「被災者支援のトリセツ」・総務省 生活支援窓口案内 第20版）。
// 電話をかけるリンクとして残さない。氷川町の公費解体の予約は 050-6887-2407／050-6887-3391（町公式）
for (const file of ["priority-support-summary.html", "hikawa-support.html", "hikawa-living-support.html", "disaster.html"]) {
  assert.doesNotMatch(fs.readFileSync(path.join(root, file), "utf8"), /href="tel:0120091110"/, `${file} に受付を終えた災害専用フリーダイヤル（0120-091-110）への電話リンクが残っています`);
}
assert.doesNotMatch(fs.readFileSync(path.join(root, "hikawa-living-support.html"), "utf8"), /0120-091-110/, "氷川町の公費解体の予約番号は 050-6887-2407／050-6887-3391 です");
// 11. 受付の最終日（lastDay）。翌日（日本時間）から表示を「受付終了」に切り替える
const lastDayCells = [];
for (const program of matrixData.programs) {
  for (const [key, cell] of Object.entries(program.data)) {
    if (!cell.lastDay) continue;
    lastDayCells.push({ program: program.id, key, ...cell });
    assert.match(cell.lastDay, /^\d{4}-\d{2}-\d{2}$/, `${program.id}（${key}）の lastDay`);
    assert.ok(["active", "report"].includes(cell.status), `${program.id}（${key}）: lastDay は受付中・完了報告のみの欄にだけ付けます`);
    const [year, month, day] = cell.lastDay.split("-").map(Number);
    const lastOfMonth = new Date(Date.UTC(year, month, 0)).getUTCDate() === day;
    assert.ok(cell.desc.includes(`${month}月${day}日`) || (lastOfMonth && (cell.desc.includes(`${month}月利用分`) || cell.desc.includes(`${month}月診療分`))),
      `${program.id}（${key}）: 説明文に最終日（${month}月${day}日）が書かれていません: ${cell.desc}`);
    const rowHtml = html.match(new RegExp(`<tr data-program="${program.id}">[\\s\\S]*?</tr>`))?.[0] || "";
    assert.match(rowHtml, new RegExp(`class="cell-muni col-${key}" data-last-day="${cell.lastDay}"`), `${program.id}（${key}）の表に data-last-day がありません`);
    const cardHtml = html.match(new RegExp(`id="card-${program.id}"[\\s\\S]*?</article>`))?.[0] || "";
    assert.match(cardHtml, new RegExp(`data-muni="${key}" data-last-day="${cell.lastDay}"`), `${program.id}（${key}）の詳細カードに data-last-day がありません`);
  }
}
assert.ok(lastDayCells.length >= 5, "受付の最終日が付いた欄が少なすぎます");
assert.match(html, /<script type="module" src="assets\/js\/pages\/priority-support-closing\.mjs/, "最終日を過ぎた欄を切り替えるスクリプトが読み込まれていません");
assert.equal(isPastLastDay("2026-12-25", new Date("2026-12-25T23:59:59+09:00")), false);
assert.equal(isPastLastDay("2026-12-25", new Date("2026-12-26T00:00:00+09:00")), true);
{
  // 実データの最終日が過ぎて「受付終了」へ書き換わっても境界を確かめられるよう、架空の欄を1つ加える
  const sample = { program: "sample", key: "sample", lastDay: "2026-12-25" };
  const fakeCells = [...lastDayCells, sample].map(cell => {
    const badge = { className: "status-badge status-active", textContent: "公式で受付中" };
    return { cell, badge, el: { dataset: { lastDay: cell.lastDay }, querySelector: () => badge } };
  });
  const root = { querySelectorAll: () => fakeCells.map(c => c.el) };
  closeExpiredCells(root, new Date("2026-12-24T23:59:00+09:00"));
  assert.ok(fakeCells.every(c => c.badge.textContent === "公式で受付中"), "最終日の前日までは受付中のまま");
  closeExpiredCells(root, new Date("2026-12-25T23:59:00+09:00"));
  assert.equal(fakeCells.find(c => c.cell === sample).badge.textContent, "本日12月25日まで", "最終日の当日は、本日までと分かること");
  const report = { className: "", textContent: "完了報告のみ受付中" };
  const reportRoot = { querySelectorAll: () => [{ dataset: { lastDay: "2026-12-25" }, querySelector: () => report }] };
  for (let i = 0; i < 2; i += 1) closeExpiredCells(reportRoot, new Date("2026-12-25T12:00:00+09:00"));
  assert.equal(report.textContent, "完了報告は本日まで", "完了報告だけの欄は、新しい申込ができるように見せない");
  assert.ok(fakeCells.filter(c => c.cell !== sample).every(c => c.badge.textContent === "公式で受付中"));
  closeExpiredCells(root, new Date("2026-12-26T00:00:00+09:00"));
  for (const c of fakeCells) {
    const expected = c.cell.lastDay <= "2026-12-25" ? "受付終了" : "公式で受付中";
    assert.equal(c.badge.textContent, expected, `${c.cell.program}（${c.cell.key}）`);
  }
  assert.equal(fakeCells.find(c => c.cell === sample).badge.className, "status-badge status-closed");
}

// 「家を直したい」は応急修理の説明へ、「仮設住宅」は仮設住宅のページへ（修理希望者を仮設住宅ページへ誘導しない）
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const needs = index.match(/<div id="citizen-needs-list"[\s\S]*?<\/div>/)?.[0];
assert.ok(needs);
assert.match(needs, /<a href="priority-support-summary\.html#card-repair">家を直したい（住宅の応急修理）<\/a>/);
assert.match(needs, /<a href="temporary-housing\.html">仮設住宅・住まいを探したい<\/a>/);
assert.match(html.match(/id="card-repair"[\s\S]*?<\/article>/)?.[0] || "", /住宅の応急修理/);

// 宇土市・宇城市の精査（2026-12-25、市公式の個別記事と照合）
{
  const cell = (id, key) => matrixData.programs.find(p => p.id === id).data[key];
  assert.ok(cell("hotel-bath", "uto").desc.includes("無料入浴証明書"), "宇土市の入浴支援：1月からの無料入浴証明書");
  assert.equal(cell("well-septic", "uto").link, "https://www.city.uto.lg.jp/article/view/1307/16958.html");
  assert.equal(cell("well-septic", "uto").lastDay, "2027-07-27");
  assert.equal(cell("disaster-loan", "uki").lastDay, "2027-02-01");
  assert.equal(cell("medical-exemption", "uki").lastDay, "2027-02-28");
  // 医療・介護の窓口負担免除は、厚生労働省の保険者一覧（令和8年12月〜令和9年2月分）に重点5市町がすべて載っている
  for (const key of ["kumamoto", "uto", "uki", "hikawa", "yatsushiro"]) {
    assert.equal(cell("medical-exemption", key).lastDay, "2027-02-28", `医療・介護の窓口負担免除（${key}）は2027年2月末まで`);
  }
  assert.doesNotMatch(matrixData.programs.find(p => p.id === "medical-exemption").lead, /11月末/);
  // 氷川町の入浴：竜北福祉センターは14〜21時（町公式 kiji0036780）。年末年始の休館と開放日（kiji0036182、12月22日更新）
  assert.match(cell("hotel-bath", "hikawa").desc, /12月31日〜1月3日/);
  {
    const hikawa = fs.readFileSync(path.join(root, "hikawa-support.html"), "utf8");
    const bath = hikawa.match(/<article id="bath">[\s\S]*?<\/article>/)?.[0] || "";
    assert.ok(bath.includes("<strong>14:00〜21:00</strong>") && bath.includes("12月31日〜1月3日休館") && bath.includes("kiji0036182"), "氷川町ガイド：竜北福祉センターのお風呂の時間と年末年始");
    assert.ok(hikawa.includes("宮原福祉センター 地図↗</a>のお風呂") && hikawa.includes("12月29日〜1月3日休館"), "氷川町ガイド：宮原福祉センターのお風呂");
    // 災害関係の窓口は役場2階（町の支援制度一覧 第3弾・1月の窓口カレンダー）。旧会場の竜翔センター（体育センター）を案内しない
    assert.doesNotMatch(hikawa, /竜翔センター2階|竜北体育センター|島地651/, "氷川町ガイド：災害関係の窓口は氷川町役場2階です");
    // 毎日の暮らし：町の支援制度一覧 第3弾（12月8日時点）に合わせる
    assert.ok(hikawa.includes("すぱーく竜北 北側駐車場") && hikawa.includes("JA吉野選果場 北側駐車場"), "氷川町ガイド：現在の応急給水栓の場所");
    assert.doesNotMatch(hikawa, /竜北野菜集荷所|最終受付は終了15分前|使用料の減免等は検討中/, "氷川町ガイド：終了・変更された発災直後の案内が残っています");
    assert.ok(hikawa.includes("12月17日で終了しました") && hikawa.includes("受付 10:00〜16:00（水・日・祝を除く）"), "氷川町ガイド：中学校の入浴終了と軽トラ貸出の受付時間");
    // 発災直後の支援（学校での物資配布・母子避難所など）は、過去の支援状況の記録として残す（削除しない）
    for (const record of ["母子避難所", "一時保育", "ペットと入れる避難所", "竜北西部小学校", "発災直後に町が行った支援の記録"]) {
      assert.ok(hikawa.includes(record), `氷川町ガイド：発災直後の支援の記録（${record}）が消えています`);
    }
    const desk = hikawa.match(/<p class="hk-service-lead" id="desk-schedule">[\s\S]*?<\/p>/)?.[0] || "";
    assert.ok(desk.includes("1月5日（火）から") && desk.includes("役場2階"), "氷川町ガイド：年明けの窓口開設日");
  }
  // 熊本市：年末年始の休み（kiji00372110）と、第10版で終了した制度・生活必需品の期限（第10版 p.40〜41・p.63〜64）
  {
    const kms = fs.readFileSync(path.join(root, "kumamoto-support.html"), "utf8");
    assert.ok(kms.includes('id="year-end"') && kms.includes("令和8年12月29日〜令和9年1月3日"), "熊本市ガイド：年末年始の窓口の休み");
    assert.doesNotMatch(kms, /無料入浴・乳児沐浴・宿泊|ストーマ用品・スポットクーラー|生活必需品・教科書・学用品/, "熊本市ガイド：第10版で終了した制度がメニュー地図に残っています");
    const kls = fs.readFileSync(path.join(root, "kumamoto-living-support.html"), "utf8");
    const necessities = kls.match(/<article class="uto-card"[^>]*>(?:(?!<\/article>)[\s\S])*?<h3>被服・寝具その他生活必需品の支給<\/h3>[\s\S]*?<\/article>/)?.[0] || "";
    assert.ok(necessities.includes("令和8年12月31日（木）") && necessities.includes("12月28日（月）まで"), "熊本市暮らしガイド：生活必需品の期限と年末の窓口");
    const cooler = kls.match(/<article class="uto-card"[^>]*>(?:(?!<\/article>)[\s\S])*?<h3>生活必需品（スポットクーラー）の貸与<\/h3>[\s\S]*?<\/article>/)?.[0] || "";
    assert.ok(cooler.includes("受付終了"), "熊本市暮らしガイド：スポットクーラーの貸与は第10版で終了");
  }
  // 八代市の建設型は第5次募集（12/25締切）の後も、4団地の随時募集（市公式 kiji00327540、12月17日更新）が続く。
  // 第5次の締切を最終日にすると、12/26に「受付終了」と誤表示される。
  const yatsuHousing = cell("const-housing", "yatsushiro");
  assert.equal(yatsuHousing.lastDay, undefined, "八代市の建設型は随時募集中のため最終日を設定しない");
  assert.ok(yatsuHousing.desc.includes("随時募集") && yatsuHousing.link.includes("kiji00327540"), "八代市の建設型：随時募集の案内");
  for (const file of ["temporary-housing.html", "yatsushiro-support.html"]) {
    const page = fs.readFileSync(path.join(root, file), "utf8");
    assert.ok(page.includes("kiji00327540") && page.includes("随時募集"), `${file}: 八代市の建設型の随時募集`);
    assert.ok(!page.includes("kiji00327522"), `${file}: 削除済みの第5次募集ページ（404）へのリンクが残っています`);
  }
}

console.log("5市町 災害支援制度まとめ・比較ページ検査（5市町・全20制度・5ステータス・特設リンク・SEO・窓口・精査データ整合性・受付終了表示・電話相談の入口・年末年始の休み・最終日の翌日に受付終了）: すべて合格");
