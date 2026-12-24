// わたしの生活再建ナビ：制度別チェックリスト進捗管理・安全な旧データ移行・共通集計モジュール
// 進捗キー形式: `${municipalityId}::${programId}::${checklistItemId}`
// これにより同じ自治体内の複数制度（例：給水支援／水質検査／井戸修理）が同一進捗を共有しない。

export const CHECKLIST_STATUSES = [
  "未確認",
  "確認済み",
  "相談中",
  "書類準備中",
  "申請済み",
  "追加書類提出待ち",
  "結果待ち",
  "手続き完了",
  "今回は必要ない",
  "あとで確認",
];

/** 制度単位の進捗キーを生成 */
export function getProgressKey(muniId, programId, checklistItemId) {
  const m = muniId && muniId !== "unknown" ? muniId : "common";
  const p = programId || "general";
  const c = checklistItemId || "item";
  return `${m}::${p}::${c}`;
}

/** 3要素キーかどうかを判定 */
export function isV3ProgressKey(key) {
  return typeof key === "string" && key.split("::").length === 3;
}

/**
 * 旧形式キー（1要素 `chk-water` / 2要素 `yatsushiro::chk-water`）を
 * 複数制度へ誤って自動複製せず、legacyChecklistRecords に安全退避する（べき等）。
 */
export function migrateChecklistRecords(rawStatus = {}, rawNextDates = {}, existingLegacy = {}) {
  const checklistStatus = {};
  const checklistNextDates = {};
  const legacyChecklistRecords = { ...(existingLegacy && typeof existingLegacy === "object" ? existingLegacy : {}) };

  for (const [k, v] of Object.entries(rawStatus || {})) {
    if (isV3ProgressKey(k)) {
      checklistStatus[k] = v;
    } else if (v && v !== "未確認") {
      legacyChecklistRecords[k] = { ...(legacyChecklistRecords[k] || {}), status: v };
    }
  }
  for (const [k, v] of Object.entries(rawNextDates || {})) {
    if (isV3ProgressKey(k)) {
      checklistNextDates[k] = v;
    } else if (v) {
      legacyChecklistRecords[k] = { ...(legacyChecklistRecords[k] || {}), nextDate: v };
    }
  }

  return { checklistStatus, checklistNextDates, legacyChecklistRecords };
}

/** ステータスが完了・不要扱い（優先行動から外す対象）か */
export function isCompletedOrSkippedStatus(status) {
  return status === "手続き完了" || status === "今回は必要ない";
}

/** ステータスが申請済み以降（申請後支援を表示すべき対象）か */
export function isPostApplicationStatus(status) {
  return status === "申請済み" || status === "追加書類提出待ち" || status === "結果待ち" || status === "手続き完了";
}

/**
 * ホーム・チェックリスト・相談用シート・印刷プレビューで完全共通利用する進捗集計。
 * @param {Array<{key:string, completeOnApplied?:boolean, hasClosingSoon?:boolean}>} rows
 * @param {Record<string,string>} statusMap
 * @param {Record<string,string>} nextDatesMap
 */
export function calculateProgress(rows, statusMap = {}, nextDatesMap = {}) {
  const summary = {
    totalRows: 0,
    targetCount: 0,
    completedCount: 0,
    consultingCount: 0,
    preparingCount: 0,
    appliedCount: 0,
    waitingCount: 0,
    actionNeededCount: 0,
    unconfirmedCount: 0,
    skippedCount: 0,
    closingSoonCount: 0,
    nextConfirmDate: "",
  };

  const confirmDates = [];

  for (const row of rows) {
    summary.totalRows++;
    const st = statusMap[row.key] || "未確認";
    const dt = nextDatesMap[row.key] || "";
    if (dt) confirmDates.push(dt);
    if (row.hasClosingSoon) summary.closingSoonCount++;

    if (st === "今回は必要ない") {
      summary.skippedCount++;
      continue;
    }

    summary.targetCount++;
    if (st === "手続き完了" || (row.completeOnApplied && st === "申請済み")) {
      summary.completedCount++;
    } else if (st === "相談中") {
      summary.consultingCount++;
    } else if (st === "書類準備中") {
      summary.preparingCount++;
    } else if (st === "申請済み") {
      summary.appliedCount++;
    } else if (st === "追加書類提出待ち") {
      summary.actionNeededCount++;
    } else if (st === "結果待ち") {
      summary.waitingCount++;
    } else {
      summary.unconfirmedCount++;
    }
  }

  confirmDates.sort();
  summary.nextConfirmDate = confirmDates[0] || "";
  return summary;
}
