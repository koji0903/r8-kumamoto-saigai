// わたしの生活再建ナビ：全シナリオ・自治体分離・複数回期限・時刻境界・モード分離・ICS・禁止表現テスト
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  matchPrograms,
  buildIcsCalendar,
  resolveProgramForMunicipality,
  evaluateDeadline,
  getNextActiveDeadline,
  detectAnswerContradictions,
  matchesMunicipality,
  buildMonthGrid,
} from "../assets/js/recovery/eligibility.js";
import {
  createInitialState,
  saveState,
  loadSavedState,
  clearSavedState,
} from "../assets/js/recovery/storage.js";

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const questions = JSON.parse(read("config/recovery-questions.json")).questions;
const programs = JSON.parse(read("public-data/recovery/programs.json")).programs;
const deadlines = JSON.parse(read("public-data/recovery/deadlines.json")).deadlines;
const checklist = JSON.parse(read("public-data/recovery/checklist.json"));

// 基本件数検証
assert.equal(questions.length, 7);
assert.ok(programs.length >= 15);
assert.ok(deadlines.length >= 15);
assert.ok(checklist.items.length >= 12);

// 禁止表現（独自断定）の検査
const uiCode = read("assets/js/recovery/eligibility.js") + read("assets/js/recovery/app.js") + read("my-recovery.html");
for (const forbidden of ["あなたは必ず受給できます", "あなたは申請できません", "確実に支給されます", "あなたは対象外です"]) {
  assert.ok(!uiCode.includes(forbidden), `禁止表現が含まれています: ${forbidden}`);
}

// 1. P0: 宇土市民に八代市専用窓口・リンクを表示しない
const saiken = programs.find((p) => p.programId === "common-seikatsu-saiken");
const utoSaiken = resolveProgramForMunicipality(saiken, "uto");
assert.ok(!utoSaiken.contactName.includes("八代市"), "宇土市向け連絡先に八代市が含まれています");
assert.ok(!utoSaiken.phone.includes("0965"), "宇土市向け電話番号に八代市の市外局番が含まれています");
assert.ok(!utoSaiken.guideUrl.includes("yatsushiro"), "宇土市向けガイドURLが八代市を指しています");

// 2. P0: 氷川町民に熊本市専用窓口を表示しない
const hikawaSaiken = resolveProgramForMunicipality(saiken, "hikawa");
assert.ok(!hikawaSaiken.contactName.includes("熊本市"));
assert.ok(!hikawaSaiken.guideUrl.includes("kumamoto"));

// 3. 自治体未選択時は地域限定制度をC区分（地域参考）へ分離する
const unselected = matchPrograms({ municipality: "unknown", needs: ["repair"] }, programs, deadlines, "2026-12-25T10:00:00+09:00");
assert.ok(!unselected.groups.A.some((e) => !e.program.isCommon), "自治体未選択時に地域限定制度がA区分へ混入しています");
assert.ok(unselected.groups.C.some((e) => e.program.programId === "uto-emergency-repair"), "地域限定制度はC区分に分離すべきです");

// 4. 結果とカレンダーで地域判定関数が一致する
assert.equal(matchesMunicipality("other", ["uto"]), false);
assert.equal(matchesMunicipality("other", ["uto", "other"]), true);
assert.equal(matchesMunicipality("unknown", ["uto"]), true);

// 5-8. 宇城市営農再開支援事業：複数回募集・16:59 vs 17:01 判定・次回募集自動切替
const r3 = deadlines.find((d) => d.deadlineId === "dl-uki-einou-r3-20261225");
assert.equal(evaluateDeadline(r3, "2026-12-25T16:59:00+09:00").isActive, true, "16:59は受付中");
assert.equal(evaluateDeadline(r3, "2026-12-25T17:01:00+09:00").label, "受付時刻経過", "17:01は受付時刻経過");
const nextBefore = getNextActiveDeadline("uki-einou-saikai", deadlines, "2026-12-25T16:59:00+09:00");
assert.equal(nextBefore.dl.round, "第3回");
const nextAfter = getNextActiveDeadline("uki-einou-saikai", deadlines, "2026-12-25T17:01:00+09:00");
assert.equal(nextAfter.dl.round, "第4回", "第3回17時経過後は自動で第4回に切り替わるべきです");

// 9. 工事完了期限と申請期限の区別
const utoRepairDl = deadlines.find((d) => d.deadlineId === "dl-uto-repair-20280127");
assert.equal(utoRepairDl.deadlineType, "工事完了期限");

// 10. 矛盾回答の検出
const warnings = detectAnswerContradictions({ done: ["none", "risai_applied"] });
assert.equal(warnings.length, 1);

// 11. requiresDamageGrade === false の窓口では被害判定確認を出さない
const consultRes = matchPrograms({ municipality: "uto", damage: "unknown", needs: ["no_advisor"] }, programs, deadlines, "2026-12-25T10:00:00+09:00");
const consultEntry = Object.values(consultRes.groups).flat().find((e) => e.program.programId === "common-general-consultation");
assert.ok(consultEntry && !consultEntry.checks.some((c) => c.includes("り災証明書")), "総合相談に不要なり災証明注意を出さないこと");

// 12. 受付終了制度はE区分に入り、ICSから除外される
const s07 = matchPrograms({ municipality: "kumamoto", damage: "half", needs: ["money"] }, programs, deadlines, "2026-12-25T10:00:00+09:00");
assert.ok(s07.groups.E.some((e) => e.program.programId === "kumamoto-emergency-small-loan-special"));
const ics = buildIcsCalendar(deadlines, "2026-12-25T18:00:00+09:00");
assert.ok(!ics.includes("dl-kumamoto-small-loan-20261030"), "受付終了予定はICSに含めない");
assert.ok(!ics.includes("dl-uki-einou-r3-20261225"), "17時経過後の第3回はICSに含めない");
assert.ok(ics.includes("dl-uki-einou-r4-20270129"), "有効な第4回はICSに含める");

// 13-18. モード分離（本人／家族／支援員）・保存失敗ハンドリング
const mem = new Map();
const fakeStorage = {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => mem.set(k, v),
  removeItem: (k) => mem.delete(k),
};
const selfState = createInitialState("self");
selfState.persist = true;
selfState.answers.municipality = "uto";
assert.equal(saveState(selfState, fakeStorage).ok, true);

const familyState = createInitialState("family");
familyState.persist = true;
familyState.answers.municipality = "yatsushiro";
assert.equal(saveState(familyState, fakeStorage).ok, true);

// 支援員モードは保存せず、本人・家族データを破壊しない
const supporterState = createInitialState("supporter");
supporterState.persist = true;
assert.equal(saveState(supporterState, fakeStorage).ok, false);
clearSavedState("supporter", fakeStorage);
assert.equal(loadSavedState("self", fakeStorage).answers.municipality, "uto", "支援員モード操作で本人データが消えないこと");
assert.equal(loadSavedState("family", fakeStorage).answers.municipality, "yatsushiro", "家族データが本人データと分離されていること");

// 容量不足エラー
const quotaStorage = {
  getItem: () => null,
  setItem: () => { const e = new Error("full"); e.name = "QuotaExceededError"; throw e; },
  removeItem: () => {},
};
assert.deepEqual(saveState(selfState, quotaStorage), { ok: false, reason: "quota" });

// 19. 具体的な困りごとラベル・living・done の抽出反映と矛盾検知強化
const livingTest = matchPrograms(
  { municipality: "uto", damage: "half", ownership: "owned", living: "temp_rental", needs: ["repair"], done: ["repair_consulted", "risai_received"] },
  programs,
  deadlines,
  "2026-12-25T10:00:00+09:00"
);
const repairEntry = Object.values(livingTest.groups).flat().find((e) => e.program.programId === "uto-emergency-repair");
assert.ok(repairEntry, "宇土市の住宅応急修理が含まれること");
assert.ok(repairEntry.reasons.some((r) => r.includes("住宅を修理したい")), "具体的な困りごとラベルが理由に含まれること");
assert.ok(repairEntry.checks.some((c) => c.includes("仮設住宅")), "みなし仮設居住時の併用注意が出ること");
assert.ok(repairEntry.checks.some((c) => c.includes("相談済み")), "repair_consulted の補足が出ること");
assert.ok(livingTest.groups.D.some((e) => e.program.programId === "common-risai-certificate"), "り災証明受取済みはD区分へ整理されること");

assert.equal(detectAnswerContradictions({ done: ["risai_received"], damage: "unassessed" }).length, 1, "り災受取済み×未判定の矛盾を検知すること");

// 20. startDate による受付開始前判定と月間カレンダーグリッド検証
assert.equal(evaluateDeadline({ date: "2027-02-26", startDate: "2027-01-10", officialStatus: "open" }, "2026-12-25T10:00:00+09:00").label, "受付開始前");
const dec2026 = buildMonthGrid(2026, 12);
assert.equal(dec2026.length % 7, 0);
assert.equal(dec2026[2].ymd, "2026-12-01", "2026年12月1日は火曜日（index 2）");
assert.equal(dec2026.filter(Boolean).length, 31, "2026年12月は31日");

// 21. checklistNextDates は保存され、checklistNotes は永続保存されない
selfState.checklistNextDates = { "chk-repair": "2027-01-15" };
selfState.checklistNotes = { "chk-repair": "秘密のメモ" };
assert.equal(saveState(selfState, fakeStorage).ok, true);
const reloadedSelf = loadSavedState("self", fakeStorage);
assert.equal(reloadedSelf.checklistNextDates["chk-repair"], "2027-01-15", "次の確認日は復元されること");
assert.deepEqual(reloadedSelf.checklistNotes, {}, "自由記述メモは永続保存されないこと");

// 22. 拡充制度（30制度/23期限）と熊本市公費・自費解体複数期限の整合検証
assert.ok(programs.length >= 30, "確認済み専用ガイドを含む30制度以上が登録されていること");
assert.ok(deadlines.length >= 23, "23件以上の期限データが登録されていること");
const hikawaGenmenRes = matchPrograms({ municipality: "hikawa", needs: ["tax"] }, programs, deadlines, "2026-12-25T10:00:00+09:00");
assert.ok(Object.values(hikawaGenmenRes.groups).flat().some((e) => e.program.programId === "hikawa-tax-genmen"), "氷川町の税・保険料減免が抽出されること");
const kumaDemoDls = deadlines.filter((d) => d.programId === "kumamoto-public-demolition");
assert.equal(kumaDemoDls.length, 2, "熊本市解体は自費償還と公費解体の2期限を持つこと");
assert.equal(getNextActiveDeadline("kumamoto-public-demolition", deadlines, "2026-12-25T10:00:00+09:00").dl.date, "2027-03-31", "直近の自費解体償還期限が先に案内されること");
assert.equal(getNextActiveDeadline("kumamoto-public-demolition", deadlines, "2027-04-01T10:00:00+09:00").dl.date, "2027-05-31", "自費償還期限経過後は公費解体期限へ自動切替すること");

// レポートと実データの件数一致
const qualityReport = JSON.parse(read("reports/my-recovery-coverage.json"));
assert.equal(qualityReport.totalPrograms, programs.length, "coverageレポートの制度数が実データと一致すること");
assert.equal(qualityReport.totalDeadlines, deadlines.length, "coverageレポートの期限数が実データと一致すること");

console.log(`わたしの生活再建ナビ: ${programs.length}制度 / ${deadlines.length}期限 / ${checklist.items.length}項目 / 地域分離・17時境界・モード分離・living/done反映・月間カレンダー・ICS・レポート整合 OK`);
