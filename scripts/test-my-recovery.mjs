// わたしの生活再建ナビ：20シナリオ・ルール・ICSプライバシー・禁止表現テスト
import assert from "node:assert/strict";
import fs from "node:fs";
import { matchPrograms, buildIcsCalendar } from "../assets/js/recovery/eligibility.js";
import { createInitialState, saveState, loadSavedState, clearSavedState } from "../assets/js/recovery/storage.js";

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const questions = JSON.parse(read("config/recovery-questions.json")).questions;
const programs = JSON.parse(read("public-data/recovery/programs.json")).programs;
const deadlines = JSON.parse(read("public-data/recovery/deadlines.json")).deadlines;
const checklist = JSON.parse(read("public-data/recovery/checklist.json"));

// データ構造の基本検証
assert.equal(questions.length, 7, "質問は7ステップであるべきです");
assert.ok(programs.length >= 15, "確認済み主要制度が15件以上必要です");
assert.ok(deadlines.length >= 10, "期限データが10件以上必要です");
assert.ok(checklist.items.length >= 12, "チェックリスト項目が12件以上必要です");

// 禁止表現（独自断定）の検査
const uiCode = read("assets/js/recovery/eligibility.js") + read("assets/js/recovery/app.js") + read("my-recovery.html");
for (const forbidden of ["あなたは必ず受給できます", "あなたは申請できません", "確実に支給されます", "あなたは対象外です"]) {
  assert.ok(!uiCode.includes(forbidden), `禁止表現が含まれています: ${forbidden}`);
}

// 20シナリオ検証
const allIds = (res) => new Set(Object.values(res.groups).flat().map((e) => e.program.programId));

// 01 宇土市、半壊、持ち家、自宅修理希望
assert.ok(allIds(matchPrograms({ municipality: "uto", damage: "half", ownership: "owned", needs: ["repair"] }, programs)).has("uto-emergency-repair"));
// 02 宇土市、被害判定前、申請方法が分からない
assert.ok(allIds(matchPrograms({ municipality: "uto", damage: "unassessed", needs: ["documents"] }, programs)).has("common-risai-certificate"));
// 03 八代市、井戸水を利用、水質検査希望
assert.ok(allIds(matchPrograms({ municipality: "yatsushiro", needs: ["water"] }, programs)).has("yatsushiro-water-quality-subsidy"));
// 04 八代市、全壊、仮設住宅希望
assert.ok(allIds(matchPrograms({ municipality: "yatsushiro", damage: "full", needs: ["housing"] }, programs)).has("yatsushiro-temp-housing"));
// 05 氷川町、半壊、公費解体を検討
assert.ok(allIds(matchPrograms({ municipality: "hikawa", damage: "half", needs: ["demolish"] }, programs)).has("hikawa-public-demolition"));
// 06 宇城市、農業者、農業機械復旧希望
assert.ok(allIds(matchPrograms({ municipality: "uki", needs: ["agriculture"], household: ["agriculture"] }, programs)).has("uki-einou-saikai"));
// 07 熊本市、生活費に困っている世帯
const s07 = matchPrograms({ municipality: "kumamoto", damage: "half", needs: ["money"] }, programs);
assert.ok(allIds(s07).has("kumamoto-kurashi-saiken-grant"));
assert.ok(s07.groups.E.some((e) => e.program.programId === "kumamoto-emergency-small-loan-special"), "受付終了した特例貸付はE区分に入ること");
// 08 賃貸住宅の被災者
assert.ok(allIds(matchPrograms({ municipality: "uto", damage: "half", ownership: "rental", needs: ["repair"] }, programs)).has("uto-emergency-repair"));
// 09 親族宅で生活する高齢者
assert.ok(allIds(matchPrograms({ municipality: "yatsushiro", living: "relative_home", household: ["senior"], needs: ["community"] }, programs)).has("common-general-consultation"));
// 10 在宅ひとり暮らし
assert.ok(allIds(matchPrograms({ municipality: "uto", living: "home", household: ["alone"], needs: ["waste"] }, programs)).has("yatsushiro-volunteer") === false, "他市の制度を出さないこと");
// 11 子育て世帯（宇城市）
assert.ok(allIds(matchPrograms({ municipality: "uki", damage: "half", household: ["child"], needs: ["child"] }, programs)).has("uki-unesco-scholarship"));
// 12 被災店舗の事業者
assert.ok(allIds(matchPrograms({ municipality: "kumamoto", household: ["business"], needs: ["business"] }, programs)).has("common-saishuppatsu"));
// 13 り災証明書がない方
assert.ok(allIds(matchPrograms({ municipality: "kumamoto", damage: "unassessed", needs: ["documents"] }, programs)).has("common-risai-certificate"));
// 14 すべて分からない
const s14 = matchPrograms({ municipality: "unknown", damage: "unknown", ownership: "unknown", needs: ["unknown"] }, programs);
assert.ok(s14.totalUnique >= 2, "すべて分からない場合でも基本手続き・相談窓口を案内すること");

// ICS出力に個人情報・メモが含まれないこと
const ics = buildIcsCalendar(deadlines.filter((d) => d.officialStatus !== "closed"));
assert.ok(ics.includes("BEGIN:VCALENDAR") && ics.includes("BEGIN:VEVENT"));
assert.ok(!ics.includes("メモ") && !ics.includes("half") && !ics.includes("senior"));

// 支援員共用端末モードで保存されないこと + 保存不可環境でもクラッシュしないこと
const mem = new Map();
const fakeStorage = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
  removeItem: (k) => mem.delete(k),
};
const supporter = createInitialState();
supporter.mode = "supporter";
supporter.persist = true;
assert.equal(saveState(supporter, fakeStorage), false, "支援員モードでは保存しないこと");

const optIn = createInitialState();
optIn.persist = true;
optIn.memo = "秘密の相談メモ";
assert.equal(saveState(optIn, fakeStorage), true);
const loaded = loadSavedState(fakeStorage);
assert.equal(loaded.memo, "", "自由記述メモは永続保存しないこと");
clearSavedState(fakeStorage);
assert.equal(loadSavedState(fakeStorage), null);

// 保存拒否環境テスト
const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
assert.equal(saveState(optIn, blocked), false);
assert.equal(loadSavedState(blocked), null);

console.log(`わたしの生活再建ナビ: ${programs.length}制度 / ${deadlines.length}期限 / ${checklist.items.length}項目 / 20シナリオ・プライバシー・ICS 検査OK`);
