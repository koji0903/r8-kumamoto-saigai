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
  resolveEffectiveStatus,
  rankPriorityActions,
  getChecklistKey,
  deadlineAppliesToMunicipality,
  formatDeadlineTime,
  getCautionTier,
  resolveNextAction,
} from "../assets/js/recovery/eligibility.js";
import {
  getProgressKey,
  migrateChecklistRecords,
  calculateProgress,
  normalizeStatus,
  CHECKLIST_STATUSES,
} from "../assets/js/recovery/progress.js";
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

// 21. v3 3要素キーの checklistNextDates は保存・復元され、checklistNotes は永続保存されない（旧1要素キーは legacyChecklistRecords に安全退避）
const repairKeyV3 = getProgressKey("uto", "uto-emergency-repair", "chk-repair");
selfState.checklistNextDates = { [repairKeyV3]: "2027-01-15", "chk-repair": "2027-01-20" };
selfState.checklistNotes = { [repairKeyV3]: "秘密のメモ" };
assert.equal(saveState(selfState, fakeStorage).ok, true);
const reloadedSelf = loadSavedState("self", fakeStorage);
assert.equal(reloadedSelf.checklistNextDates[repairKeyV3], "2027-01-15", "v3キーの次の確認日は復元されること");
assert.equal(reloadedSelf.legacyChecklistRecords["chk-repair"].nextDate, "2027-01-20", "旧1要素キーは自動複製せず安全退避されること");
assert.deepEqual(reloadedSelf.checklistNotes, {}, "自由記述メモは永続保存されないこと");

// 22. 第5次 P0 回帰テスト（自治体別期限分離・熊本市公費/自費解体・宇土市窓口/アンカー・実効状態・ICS時刻）
// 01-04: 宇土・宇城・氷川・熊本に八代市のり災証明期限（2027-01-29）を表示しない
for (const muni of ["uto", "uki", "hikawa", "kumamoto"]) {
  const dl = getNextActiveDeadline("common-risai-certificate", deadlines, "2026-12-25T10:00:00+09:00", { municipalityId: muni });
  // 2026年12月27日に熊本市（3/31）と宇城市（窓口1/29）の期限を公式で確認して登録した。八代市の期限は流用しない。
  assert.ok(dl === null || dl.dl.municipalityId === muni, `${muni} に八代市のり災証明期限を適用しないこと`);
}
const yatsushiroRisaiDl = getNextActiveDeadline("common-risai-certificate", deadlines, "2026-12-25T10:00:00+09:00", { municipalityId: "yatsushiro" });
assert.equal(yatsushiroRisaiDl.dl.date, "2027-01-29", "八代市選択時のみ八代市期限を返すこと");

// 05-07: 熊本市公費解体の申請期限=3/31、不足書類提出期限=5/31、4/1は新規申請受付中としない
const kumaDemoProg = programs.find((p) => p.programId === "kumamoto-public-demolition");
const kumaPubApply = deadlines.find((d) => d.deadlineId === "dl-kumamoto-public-demolition-20270331");
const kumaPubDocs = deadlines.find((d) => d.deadlineId === "dl-kumamoto-public-demolition-20270531");
assert.equal(kumaPubApply.date, "2027-03-31");
assert.equal(kumaPubApply.deadlineType, "申請期限");
assert.equal(kumaPubDocs.date, "2027-05-31");
assert.equal(kumaPubDocs.deadlineType, "不足書類提出期限");
const kumaOnApr1 = resolveEffectiveStatus(kumaDemoProg, deadlines, "2027-04-01T10:00:00+09:00", "kumamoto");
assert.equal(kumaOnApr1.isOpenForNew, false, "4月1日に新規申請を受付中としないこと");
assert.ok(kumaOnApr1.extraNote.includes("2027-05-31"), "既申請者の不足書類提出期限を別枠で案内すること");

// 08-09: 宇土市り災証明書の電話番号（0964-27-3314）とアンカー（#uto）
const risaiProg = programs.find((p) => p.programId === "common-risai-certificate");
const utoRisai = resolveProgramForMunicipality(risaiProg, "uto");
assert.equal(utoRisai.phone, "0964-27-3314", "宇土市り災証明書の公式番号であること");
assert.equal(utoRisai.guideUrl, "risai-certificate.html#uto");
assert.ok(read("risai-certificate.html").includes('id="uto"'), "risai-certificate.html に id=\"uto\" アンカーが存在すること");

// 10-11: 八代市仮設(12/26・随時募集4団地継続中)・宇土市仮設(1/9・期限経過)の実効状態
const yatsuTemp = programs.find((p) => p.programId === "yatsushiro-temp-housing");
const yatsuTempDec26 = resolveEffectiveStatus(yatsuTemp, deadlines, "2026-12-26T10:00:00+09:00", "yatsushiro");
assert.equal(yatsuTempDec26.isOpenForNew, true, "12/26に八代市仮設は4団地の随時募集として新規申込可能であること");
assert.equal(yatsuTempDec26.canApplyNew, true, "12/26に八代市仮設は canApplyNew=true であること");
assert.equal(yatsuTempDec26.css, "open", "12/26に八代市仮設は open 表示であること");
assert.equal(yatsuTempDec26.label, "随時受付中", "12/26に八代市仮設は『随時受付中』表示であること");
assert.ok(yatsuTempDec26.availableProcedures.some((x) => x.dl.deadlineId === "dl-yatsushiro-temp-ongoing"), "八代市仮設の随時募集手続きが含まれること");
assert.ok(yatsuTempDec26.extraNote.includes("新規で申し込めます"), "第5次終了後も随時募集で新規申込可能なことが案内されること");
assert.ok(yatsuTemp.firstStep.includes("12月26日〜1月3日"), "八代市仮設の年末年始の受付休みが案内されること");
const utoTemp = programs.find((p) => p.programId === "uto-temp-housing-4");
assert.equal(resolveEffectiveStatus(utoTemp, deadlines, "2027-01-09T10:00:00+09:00", "uto").isOpenForNew, false, "1/9に宇土市仮設を受付中としないこと");

// 14: ボランティア期限と災害ごみ期限の分離
assert.ok(programs.some((p) => p.programId === "yatsushiro-disaster-waste"), "八代市災害ごみが独立制度であること");
assert.equal(deadlines.find((d) => d.deadlineId === "dl-yatsushiro-waste-20261228").programId, "yatsushiro-disaster-waste");

// 16: ICS への締切時刻（UTC変換）と VALARM 反映
const icsTimed = buildIcsCalendar(deadlines, "2026-12-25T10:00:00+09:00", { alarmDays: 3, municipalityId: "uki" });
assert.ok(icsTimed.includes("DTEND:20261225T080000Z"), "17:00 JST が 08:00 UTC として出力されること");
assert.ok(icsTimed.includes("TRIGGER:-P3D"), "希望時のみ VALARM が付与されること");
assert.ok(!icsTimed.includes("dl-yatsushiro-"), "宇城市ICSに八代市期限を含めないこと");

// 19: 自治体未選択時に限定期限を適用しない
assert.equal(deadlineAppliesToMunicipality(yatsushiroRisaiDl.dl, "unknown"), false);

// 20/22: 地域変更時のチェックリスト進捗キー分離
assert.notEqual(getChecklistKey("chk-repair", "uto"), getChecklistKey("chk-repair", "kumamoto"));

// 23: 優先行動から期限経過済み制度を除外（宇土市仮設 1/9）、八代市仮設は12/26時点で随時募集のため除外しない
const utoExpiredGroups = matchPrograms({ municipality: "uto", needs: ["housing"] }, programs, deadlines, "2027-01-09T10:00:00+09:00").groups;
const rankedUtoAfterExp = rankPriorityActions(utoExpiredGroups, { municipality: "uto", needs: ["housing"] }, []);
assert.ok(!rankedUtoAfterExp.some((e) => e.program.programId === "uto-temp-housing-4"), "期限経過済み仮設住宅を優先行動から除外すること");

// 17: 制度カード（resolveEffectiveStatus）とカレンダー（evaluateDeadline）の受付状態一致
const utoEinou = programs.find((p) => p.programId === "uki-einou-saikai");
const cardEff = resolveEffectiveStatus(utoEinou, deadlines, "2026-12-25T16:59:00+09:00", "uki");
const calEv = evaluateDeadline(cardEff.nextAppDeadline.dl, "2026-12-25T16:59:00+09:00");
assert.equal(cardEff.label, calEv.label, "制度カードとカレンダーの受付状態ラベルが一致すること");

// 18: 相談用シートと制度カードの期限一致（同じ getNextActiveDeadline を参照）
assert.equal(
  getNextActiveDeadline("uki-einou-saikai", deadlines, "2026-12-25T17:01:00+09:00", { municipalityId: "uki" }).dl.date,
  resolveEffectiveStatus(utoEinou, deadlines, "2026-12-25T17:01:00+09:00", "uki").nextAppDeadline.dl.date
);

// 21: 保存情報削除後の復元防止
clearSavedState("self", fakeStorage);
assert.equal(loadSavedState("self", fakeStorage), null, "削除後に loadSavedState が null を返すこと");

// 24: 日付境界（23:59 JST vs 翌00:01 JST）の判定
const bdl = { date: "2026-12-25", endAt: "", officialStatus: "open" };
assert.equal(evaluateDeadline(bdl, "2026-12-25T23:59:00+09:00").label, "本日締切");
assert.equal(evaluateDeadline(bdl, "2026-12-26T00:01:00+09:00").isActive, false);

// 25: 古い期限のみ残った場合の期限経過・要確認検出（宇土市仮設 2/1）および再発行のみ残る場合の判定（八代市証明書 4/1）
const staleEff = resolveEffectiveStatus(utoTemp, deadlines, "2027-02-01T10:00:00+09:00", "uto");
assert.equal(staleEff.label, "期限経過・延長確認中");
const yatsuCertReissueOnly = resolveEffectiveStatus(risaiProg, deadlines, "2027-04-01T10:00:00+09:00", "yatsushiro");
assert.equal(yatsuCertReissueOnly.isOpenForNew, false, "再発行のみ残る場合は新規申込可能としないこと");
assert.equal(yatsuCertReissueOnly.label, "再発行のみ受付");

// === 第6次回帰テスト ===
// 01-06: 八代市証明書の申請方法別・種類別・再発行期限分離
const yRisaiWin = deadlines.find((d) => d.deadlineId === "dl-yatsushiro-risai-20270129");
const yRisaiOnl = deadlines.find((d) => d.deadlineId === "dl-yatsushiro-risai-online-20270131");
const yHisai = deadlines.find((d) => d.deadlineId === "dl-yatsushiro-hisai-20270331");
assert.equal(evaluateDeadline(yRisaiWin, "2027-01-29T15:59:00+09:00").isActive, true, "1/29 15:59は窓口受付中");
assert.equal(evaluateDeadline(yRisaiWin, "2027-01-29T16:01:00+09:00").label, "受付時刻経過", "1/29 16:01は窓口締切経過");
const yJan30 = resolveEffectiveStatus(risaiProg, deadlines, "2027-01-30T10:00:00+09:00", "yatsushiro");
assert.equal(yJan30.isOpenForNew, true, "1/30にオンライン/被災証明書が残るため全体終了としない");
assert.ok(yJan30.availableProcedures.some((x) => x.dl.deadlineId === "dl-yatsushiro-risai-online-20270131"), "1/30にオンライン申請が表示されること");
assert.equal(evaluateDeadline(yRisaiOnl, "2027-01-31T16:01:00+09:00").isActive, false, "1/31 16:01はオンライン終了");
const yFeb01 = resolveEffectiveStatus(risaiProg, deadlines, "2027-02-01T10:00:00+09:00", "yatsushiro");
assert.ok(yFeb01.availableProcedures.some((x) => x.dl.deadlineId === "dl-yatsushiro-hisai-20270331"), "2/1に被災証明書の案内が残ること");
assert.ok(yFeb01.availableProcedures.some((x) => x.dl.deadlineId === "dl-yatsushiro-cert-reissue"), "再発行の案内が期限後も残ること");

// 08-10: 4月1日以降の未申請者 vs 申請済み利用者（不足書類5/31）
const kumaProgKey = getProgressKey("kumamoto", "kumamoto-public-demolition", "chk-demolition");
const kumaGroupsApr1 = matchPrograms({ municipality: "kumamoto", needs: ["demolish"] }, programs, deadlines, "2027-04-01T10:00:00+09:00").groups;
assert.ok(!rankPriorityActions(kumaGroupsApr1, { municipality: "kumamoto" }, [], {}).some((e) => e.program.programId === "kumamoto-public-demolition"), "4/1未申請者は優先行動に入れない");
assert.ok(rankPriorityActions(kumaGroupsApr1, { municipality: "kumamoto" }, [], { [kumaProgKey]: "申請済み" }).some((e) => e.program.programId === "kumamoto-public-demolition"), "4/1申請済みの不足書類提出は優先行動に残す");

// 12-15: 制度別3要素キー分離（水質検査完了でも井戸修理は未完了、持続化と利子補給も独立）
const kWaterQ = getProgressKey("yatsushiro", "yatsushiro-water-quality-subsidy", "chk-water");
const kWell = getProgressKey("yatsushiro", "yatsushiro-well-repair", "chk-water");
const kJizo = getProgressKey("uto", "uto-jizokuka-disaster", "chk-business");
const kInt = getProgressKey("uto", "uto-interest-subsidy", "chk-business");
assert.notEqual(kWaterQ, kWell);
assert.notEqual(kJizo, kInt);
const progMapTest = { [kWaterQ]: "手続き完了" };
assert.equal(progMapTest[kWell] || "未確認", "未確認", "水質検査完了後も井戸修理は未完了であること");

// 16: 旧保存データの安全なべき等移行（自動複製しない）
const mig1 = migrateChecklistRecords({ "yatsushiro::chk-water": "手続き完了", [kWaterQ]: "相談中" }, {});
const mig2 = migrateChecklistRecords(mig1.checklistStatus, mig1.checklistNextDates, mig1.legacyChecklistRecords);
assert.deepEqual(mig1, mig2, "移行処理はべき等であること");
assert.equal(mig1.checklistStatus[kWell], undefined, "旧キーを別制度の完了として自動複製しないこと");
assert.equal(mig1.legacyChecklistRecords["yatsushiro::chk-water"].status, "手続き完了", "旧記録は安全退避されること");

// 17: calculateProgress 共通集計
const pSum = calculateProgress([{ key: kWaterQ }, { key: kWell }, { key: kJizo }], { [kWaterQ]: "相談中", [kWell]: "手続き完了", [kJizo]: "今回は必要ない" });
assert.equal(pSum.consultingCount, 1);
assert.equal(pSum.completedCount, 1);
assert.equal(pSum.skippedCount, 1);
assert.equal(pSum.targetCount, 2);

// 19: 宇城市営農再開支援 第5回経過後（2027-02-27）の「次回未定」判定
const ukiEinouEff = resolveEffectiveStatus(utoEinou, deadlines, "2027-02-27T10:00:00+09:00", "uki");
assert.equal(ukiEinouEff.label, "次回未定");
assert.ok(ukiEinouEff.extraNote.includes("第6回"), "第6回未定の案内が含まれること");

// 20: 相談窓口に不要な「期限未確認」を出さない
const genConsult = programs.find((p) => p.programId === "common-general-consultation");
assert.equal(resolveEffectiveStatus(genConsult, deadlines, "2026-12-25T10:00:00+09:00", "uto").label, "相談窓口");

// 22: 完了済み手続きが優先行動から除外される
const yatsuWaterGroups = matchPrograms({ municipality: "yatsushiro", needs: ["water"] }, programs, deadlines, "2026-12-25T10:00:00+09:00").groups;
assert.ok(!rankPriorityActions(yatsuWaterGroups, { municipality: "yatsushiro" }, [], { [kWaterQ]: "手続き完了" }).some((e) => e.program.programId === "yatsushiro-water-quality-subsidy"));

// 23: 全31制度に caution が存在し重要度分類できる
for (const p of programs) {
  assert.ok(p.caution && p.caution.length > 0, `caution 未設定: ${p.programId}`);
  assert.notEqual(getCautionTier(p), "none");
}

// 25: 16:00 JST 締切の ICS UTC 変換（07:00 UTC）
const icsYatsu = buildIcsCalendar([yRisaiWin], "2026-12-25T10:00:00+09:00", { municipalityId: "yatsushiro" });
assert.ok(icsYatsu.includes("DTEND:20270129T070000Z"), "16:00 JST が 07:00 UTC としてICS出力されること");
assert.equal(formatDeadlineTime(yRisaiWin), "16:00まで");

// 26: カレンダーと本人の次回確認日の整合性（calculateProgress の nextConfirmDate）
const dateSum = calculateProgress([{ key: kWaterQ }, { key: kWell }], {}, { [kWaterQ]: "2027-01-20", [kWell]: "2027-01-10" });
assert.equal(dateSum.nextConfirmDate, "2027-01-10", "最も近い次回確認日が算出されること");

// 27: 期限経過後も申請済み進捗を維持すること
const apr1Progress = calculateProgress([{ key: kumaProgKey }], { [kumaProgKey]: "申請済み" }, {});
assert.equal(apr1Progress.appliedCount, 1, "期限経過後も申請済み進捗が維持・集計されること");

// 28: 端末保存を利用しない場合（persist=false）でも全判定機能が動作すること
const volatileState = createInitialState("self");
assert.equal(volatileState.persist, false);
assert.equal(saveState(volatileState, fakeStorage).ok, false);
assert.ok(matchPrograms({ municipality: "uto", needs: ["repair"] }, programs, deadlines, "2026-12-25T10:00:00+09:00").totalUnique > 0);

// 29: 支援員モードでの初期生成・非保存・消去の安全性
const supInit = createInitialState("supporter");
assert.equal(supInit.mode, "supporter");
assert.equal(saveState({ ...supInit, persist: true }, fakeStorage).ok, false);

// 30: 未登録制度への代替導線（自治体総合ガイドHTMLが存在すること）
for (const guideHtml of ["uto-support.html", "uki-support.html", "hikawa-support.html", "yatsushiro-support.html", "kumamoto-support.html", "municipalities.html"]) {
  assert.ok(fs.existsSync(new URL(`../${guideHtml}`, import.meta.url)), `代替導線が存在すること: ${guideHtml}`);
}

// === 第7次回帰テスト ===
// 01-03: 地域未選択時に特定自治体限定制度を優先行動に絶対に入れない
const unknownMuniRes = matchPrograms({ municipality: "unknown", damage: "half", ownership: "owned", needs: ["water"] }, programs, deadlines, "2026-12-25T10:00:00+09:00");
const unknownPrio = rankPriorityActions(unknownMuniRes.groups, { municipality: "unknown" }, [], {});
assert.ok(!unknownPrio.some((e) => !e.program.isCommon), "地域未選択時に宇土市・熊本市等の限定制度を優先行動に入れないこと");
assert.ok(unknownMuniRes.groups.C.some((e) => e.isLocalReference), "地域限定参考フラグが付与されること");

// 04-05: localStorage プロパティ取得自体が SecurityError の環境でも例外を投げない
const origDesc = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
let storageAccessed = false;
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  get() {
    storageAccessed = true;
    const e = new Error("blocked");
    e.name = "SecurityError";
    throw e;
  },
});
try {
  assert.equal(loadSavedState("self"), null, "SecurityError時にnullを返すこと");
  assert.equal(saveState({ ...createInitialState("self"), persist: true }).ok, false, "SecurityError時にok:falseを返すこと");
  storageAccessed = false;
  assert.equal(saveState({ ...createInitialState("supporter"), persist: true }).ok, false);
  assert.equal(storageAccessed, false, "支援員モードではストレージ取得自体を行わないこと");
} finally {
  if (origDesc) Object.defineProperty(globalThis, "localStorage", origDesc);
  else delete globalThis.localStorage;
}

// 08-09: 八代市証明書 2027-04-01 は再発行のみ受付（新規申請不可）
const yApr1 = resolveEffectiveStatus(risaiProg, deadlines, "2027-04-01T10:00:00+09:00", "yatsushiro");
assert.equal(yApr1.isOpenForNew, false, "4/1に再発行のみを新規申請可能扱いしないこと");
assert.equal(yApr1.canApplyNew, false);
assert.equal(yApr1.canRequestReissue, true);
assert.equal(yApr1.label, "再発行のみ受付");

// 10-12: 熊本市公費解体の状況別 nextAction と 2027-05-30 の最優先表示
const kumaMay30Groups = matchPrograms({ municipality: "kumamoto", needs: ["demolish", "documents"] }, programs, deadlines, "2027-05-30T10:00:00+09:00").groups;
const kumaMay30Ranked = rankPriorityActions(kumaMay30Groups, { municipality: "kumamoto" }, [], { [kumaProgKey]: "追加書類提出待ち" });
assert.equal(kumaMay30Ranked[0].program.programId, "kumamoto-public-demolition", "5/30に追加書類提出待ちの公費解体が最優先に来ること");
assert.ok(kumaMay30Ranked[0].nextAction.text.includes("不足書類"), "状況に応じた不足書類の行動案内が出ること");
const kumaEntryDone = { program: kumaDemoProg, effectiveStatus: yApr1 };
assert.ok(resolveNextAction(kumaEntryDone, "手続き完了").text.includes("完了記録"));

// 13-17: 進捗集計バグ修正（A: 不要+期限30日以内, B: 完了+期限30日以内, C: 確認済み+期限なし）
const sumBugFix = calculateProgress(
  [
    { key: "kA", hasClosingSoon: true },
    { key: "kB", hasClosingSoon: true },
    { key: "kC", hasClosingSoon: false },
  ],
  { kA: "今回は必要ない", kB: "手続き完了", kC: "確認済み" },
  { kA: "2026-12-28", kB: "2026-12-29", kC: "2026-12-01" },
  "2026-12-25"
);
assert.equal(sumBugFix.targetCount, 2);
assert.equal(sumBugFix.completedCount, 1);
assert.equal(sumBugFix.reviewedCount, 1);
assert.equal(sumBugFix.unconfirmedCount, 0);
assert.equal(sumBugFix.closingSoonCount, 0, "不要・完了は締切件数から除外されること");
assert.equal(sumBugFix.nextConfirmDate, "", "過去日は次回確認日に含めないこと");
assert.equal(sumBugFix.overdueConfirmCount, 1);

// 18: 状態マスタ統一（「確認した」→「確認済み」）
assert.equal(normalizeStatus("確認した"), "確認済み");
assert.deepEqual(CHECKLIST_STATUSES, checklist.statuses, "progress.js と checklist.json の状態マスタが完全一致すること");

// §12: 動的リンク自動検査（全31制度＋全24期限の内部HTML・ハッシュアンカー存在確認）
const htmlCache = new Map();
const checkInternalLink = (url, label) => {
  if (!url || /^https?:\/\//.test(url) || url.startsWith("tel:")) return;
  const [file, hash] = url.split("#");
  if (!file) return;
  assert.ok(fs.existsSync(new URL(`../${file}`, import.meta.url)), `リンク先が存在しません: ${url} (${label})`);
  if (hash) {
    if (!htmlCache.has(file)) htmlCache.set(file, read(file));
    const html = htmlCache.get(file);
    assert.ok(html.includes(`id="${hash}"`) || html.includes(`id='${hash}'`), `アンカー #${hash} が ${file} に存在しません (${label})`);
  }
};
for (const p of programs) {
  checkInternalLink(p.officialUrl, p.programId);
  if (p.byMunicipality) {
    for (const [m, info] of Object.entries(p.byMunicipality)) {
      checkInternalLink(info.guideUrl, `${p.programId}.${m}`);
    }
  }
}
for (const d of deadlines) {
  checkInternalLink(d.url, d.deadlineId);
}

// レポートと実データの件数一致
const qualityReport = JSON.parse(read("reports/my-recovery-coverage.json"));
assert.equal(qualityReport.totalPrograms, programs.length, "coverageレポートの制度数が実データと一致すること");
assert.equal(qualityReport.totalDeadlines, deadlines.length, "coverageレポートの期限数が実データと一致すること");

console.log(`わたしの生活再建ナビ: ${programs.length}制度 / ${deadlines.length}期限 / ${checklist.items.length}項目 / 第5次回帰テスト（地域別期限・熊本市解体3/31&5/31・宇土市窓口/アンカー・実効状態・ICS時刻・優先順位・進捗分離） OK`);
