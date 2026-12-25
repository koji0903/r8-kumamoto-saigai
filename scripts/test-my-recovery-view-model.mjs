#!/usr/bin/env node
// 第8次：共通 ViewModel（buildRecoveryViewModel）による画面間整合性・矛盾ゼロ検査
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildRecoveryViewModel } from "../assets/js/recovery/view-model.js";
import { getProgressKey } from "../assets/js/recovery/progress.js";
import { renderProgramCard } from "../assets/js/recovery/components.js";

const readJson = (rel) => JSON.parse(fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
const programs = readJson("public-data/recovery/programs.json").programs;
const deadlines = readJson("public-data/recovery/deadlines.json").deadlines;

// 01-05: 熊本市・2027-05-30・追加書類提出待ち（ホームの締切件数=1、優先行動=不足書類あと1日、矛盾ゼロ）
const kumaKey = getProgressKey("kumamoto", "kumamoto-public-demolition", "chk-demolition");
const vmKuma = buildRecoveryViewModel({
  answers: { municipality: "kumamoto", damage: "half", ownership: "owned", needs: ["demolish"] },
  programs,
  deadlines,
  checklistStatus: { [kumaKey]: "追加書類提出待ち" },
  now: "2027-05-30T10:00:00+09:00",
});
assert.equal(vmKuma.progressSummary.closingSoonCount, 1, "ホームの期限が近い手続きが1件であること");
assert.equal(vmKuma.priorityActions[0].programId, "kumamoto-public-demolition", "最優先行動が公費解体であること");
assert.ok(vmKuma.priorityActions[0].priorityReason.includes("あと1日"), "あと1日と表示されること");
assert.equal(vmKuma.priorityActions[0].effectiveActionDeadline.dl.date, "2027-05-31", "カード・ホーム・優先行動の期限が5/31で一致すること");
assert.equal(vmKuma.priorityActions[0].actionHeading, "今、必要なこと", "見出しが状況別であること");
assert.ok(!vmKuma.priorityActions[0].nextAction.text.includes("事前予約"), "申請済みの人に申請前案内を出さないこと");

// 06-08: 八代市・2027-04-01・再発行のみ受付（相談シート追加可、新規申請書類非表示、未完了に含めない）
const vmYatsuApr1 = buildRecoveryViewModel({
  answers: { municipality: "yatsushiro", damage: "half", needs: ["documents"] },
  programs,
  deadlines,
  now: "2027-04-01T10:00:00+09:00",
});
const risaiVm = vmYatsuApr1.allEnriched.find((x) => x.programId === "common-risai-certificate");
assert.equal(risaiVm.isReissueOnly, true);
assert.equal(risaiVm.actionHeading, "再発行について");
assert.equal(risaiVm.isEligibleForSummary, true, "再発行の相談を相談用シートに追加できること");
assert.equal(risaiVm.isEligibleForChecklist, false, "再発行のみ未利用を新規未完了に含めないこと");
assert.ok(risaiVm.requiredDocuments.every((d) => !d.includes("被害状況の写真")), "再発行時に新規申請用書類を表示しないこと");

// 09-10: 地域未選択の参考制度を進捗集計・チェックリスト・優先行動から完全除外
const vmUnknown = buildRecoveryViewModel({
  answers: { municipality: "unknown", damage: "half", ownership: "owned", needs: ["water"] },
  programs,
  deadlines,
  now: "2026-12-25T10:00:00+09:00",
});
assert.ok(vmUnknown.localReferencePrograms.length > 0, "地域限定参考制度自体は別枠で保持されること");
assert.ok(!vmUnknown.checklistItems.some((x) => x.isRegionalReference), "チェックリストに地域限定参考制度を含めないこと");
assert.ok(!vmUnknown.priorityActions.some((x) => x.isRegionalReference), "優先行動に地域限定参考制度を含めないこと");
assert.equal(vmUnknown.checklistItems.length, vmUnknown.progressSummary.totalRows, "ホームとチェックリストの件数が完全一致すること");

// 11: 条件変更で対象外になった保存済み制度を無言で消さない
const vmOut = buildRecoveryViewModel({
  answers: { municipality: "uto", needs: ["water"] },
  programs,
  deadlines,
  savedProgramIds: ["uki-einou-saikai"],
  now: "2026-12-25T10:00:00+09:00",
});
assert.equal(vmOut.outOfScopeSavedPrograms.length, 1, "対象外になった保存済み制度が明示保持されること");
assert.equal(vmOut.outOfScopeSavedPrograms[0].programId, "uki-einou-saikai");

// 12: 受付終了制度（緊急小口資金特例）を未申請時に未確認手続きへ含めない
const vmKumaMoney = buildRecoveryViewModel({
  answers: { municipality: "kumamoto", needs: ["money"] },
  programs,
  deadlines,
  now: "2026-12-25T10:00:00+09:00",
});
assert.ok(vmKumaMoney.closedPrograms.some((x) => x.programId === "kumamoto-emergency-small-loan-special"));
assert.ok(!vmKumaMoney.checklistItems.some((x) => x.programId === "kumamoto-emergency-small-loan-special"), "受付終了制度を未申請時にチェックリストへ含めないこと");

// 13: components.js の renderProgramCard 出力整合（再発行のみ時に新規申請書類が出ない＆5/31提出期限が表示される）
const risaiCardHtml = renderProgramCard(risaiVm, "yatsushiro");
assert.ok(risaiCardHtml.includes("再発行について"), "再発行カードの見出しが統一されていること");
assert.ok(risaiCardHtml.includes("相談シートに追加"), "再発行のみでも相談シートに追加ボタンが出ること");
const kumaCardHtml = renderProgramCard(vmKuma.priorityActions[0], "kumamoto");
assert.ok(kumaCardHtml.includes("今、必要なこと"), "追加書類提出待ちカードの見出しが統一されていること");
assert.ok(kumaCardHtml.includes("5月31日"), "カードに不足書類提出期限5月31日が出ること");
assert.ok(!kumaCardHtml.includes("期限が迫っていません"), "矛盾文言を含まないこと");

// 14: 同一制度内の procedureId 4要素キー分離（公費申請・不足書類・自費償還）
const kPubApply = getProgressKey("kumamoto", "kumamoto-public-demolition", "chk-demolition", "public-demolition-apply");
const kPubDocs = getProgressKey("kumamoto", "kumamoto-public-demolition", "chk-demolition", "public-demolition-docs");
const kSelfApply = getProgressKey("kumamoto", "kumamoto-public-demolition", "chk-demolition", "self-demolition-apply");
assert.equal(new Set([kPubApply, kPubDocs, kSelfApply]).size, 3, "4要素キーが手続きごとに一意であること");

console.log("共通 ViewModel 画面間整合性・矛盾ゼロ検査（熊本市5/30・八代市4/1再発行・地域未選択分離・受付終了分離・対象外保存保持）OK");
