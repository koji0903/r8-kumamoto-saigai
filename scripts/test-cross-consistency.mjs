// 横断整合性テスト：
// ・八代市の版・制度数（第12版・全62制度）のページ間一致
// ・市町村数（21市町村 / 災害VC 11社協）のメニュー・データ一致
// ・宇城市の市民向け本文に技術用語（HTTP 404 / resource.php 等）を出さない
// ・JST期限判定ヘルパー（scripts/deadline-status.mjs）の正常／境界ケース
import assert from "node:assert/strict";
import fs from "node:fs";
import { evaluateDeadlineStatus, toJstDateString } from "./deadline-status.mjs";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

// 1. 八代市の版・制度数の横断一致
const ys = read("yatsushiro-support.html");
const yl = read("yatsushiro-living-support.html");
assert.ok(ys.includes("第12版・全62制度"), "yatsushiro-support.html に第12版・全62制度がありません");
assert.ok(!ys.includes("本ページの制度一覧は第11版です"), "yatsushiro-support.html 下部に旧第11版表記が残っています");
assert.ok(!ys.includes("第11版（2026年12月10日時点）"), "yatsushiro-support.html に旧基準日表記が残っています");
assert.ok(!ys.includes("全59の支援制度"), "yatsushiro-support.html のSEO説明文に全59の支援制度が残っています");
assert.ok(!yl.includes("全59制度"), "yatsushiro-living-support.html に全59制度が残っています");
assert.ok(yl.includes("第12版」全62制度"), "yatsushiro-living-support.html に第12版・全62制度表記がありません");

// 八代市の終了した相談会が開催中表記になっていないこと
assert.ok(ys.includes("開催終了</span>被災者向け「くらしとお金の無料相談会」"), "12/23 FP相談会が開催終了表示になっていません");
assert.ok(ys.includes("開催終了</span> 建築士による被災住宅相談会"), "12/10・24 建築士対面相談会が開催終了表示になっていません");

// 2. 市町村数・社協数の表記一致（org-site.js）
const org = read("org-site.js");
assert.ok(org.includes("県内21市町村の被害・窓口まとめ"), "org-site.js の市町村別情報一覧は県内21市町村であるべきです");
assert.ok(!org.includes("全11市町村の被害・窓口まとめ"), "org-site.js に旧「全11市町村」が残っています");
assert.ok(org.includes("全11社協の開設・募集・移行状況"), "org-site.js の災害VCは全11社協と正確に表示してください");

// 3. 宇城市の市民向け本文に技術用語を出さない
const uki = read("uki-support.html");
for (const jargon of ["HTTP 404", "resource.php", "PDF直リンク", "取得不能"]) {
  assert.ok(!uki.includes(jargon), `uki-support.html の市民向け本文に技術用語「${jargon}」が残っています`);
}

// 4. JST期限判定ロジック（任意日時テスト）
assert.equal(toJstDateString("2026-12-24T15:30:00Z"), "2026-12-25", "UTC 15:30 は JST 翌日 00:30");
assert.equal(evaluateDeadlineStatus({ startDate: "2026-12-26", applicationDeadline: "2027-01-31" }, "2026-12-25"), "受付開始前");
assert.equal(evaluateDeadlineStatus({ applicationDeadline: "2027-03-31" }, "2026-12-25"), "受付中");
assert.equal(evaluateDeadlineStatus({ applicationDeadline: "2027-01-20" }, "2026-12-25"), "締切まで30日以内");
assert.equal(evaluateDeadlineStatus({ applicationDeadline: "2026-12-30" }, "2026-12-25"), "締切まで7日以内");
assert.equal(evaluateDeadlineStatus({ applicationDeadline: "2026-12-25" }, "2026-12-25"), "本日締切");
assert.equal(evaluateDeadlineStatus({ applicationDeadline: "2026-12-24" }, "2026-12-25"), "期限経過・延長有無確認中");
assert.equal(evaluateDeadlineStatus({ applicationDeadline: "2026-12-24", officialStatus: "closed" }, "2026-12-25"), "受付終了");
assert.equal(evaluateDeadlineStatus({ officialStatus: "ongoing" }, "2026-12-25"), "随時受付");
assert.equal(evaluateDeadlineStatus({ officialStatus: "checking" }, "2026-12-25"), "受付状況確認中");

console.log("横断整合性・JST期限判定・市民向け表現検査 OK");
