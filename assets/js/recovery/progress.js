// わたしの生活再建ナビ：制度別チェックリスト進捗管理・状態マスタ正本・安全な旧データ移行・共通集計モジュール
// 進捗キー形式: `${municipalityId}::${programId}::${checklistItemId}`

export const PROGRESS_STATES = [
  { id: "unchecked", label: "未確認" },
  { id: "reviewed", label: "確認済み" },
  { id: "consulting", label: "相談中" },
  { id: "preparing", label: "書類準備中" },
  { id: "applied", label: "申請済み" },
  { id: "additional_documents", label: "追加書類提出待ち" },
  { id: "waiting", label: "結果待ち" },
  { id: "completed", label: "手続き完了" },
  { id: "skipped", label: "今回は必要ない" },
  { id: "later", label: "あとで確認" },
];

export const CHECKLIST_STATUSES = PROGRESS_STATES.map((s) => s.label);

const STATUS_ALIASES = new Map([
  ["確認した", "確認済み"],
  ["unchecked", "未確認"],
  ["reviewed", "確認済み"],
  ["consulting", "相談中"],
  ["preparing", "書類準備中"],
  ["applied", "申請済み"],
  ["additional_documents", "追加書類提出待ち"],
  ["waiting", "結果待ち"],
  ["completed", "手続き完了"],
  ["skipped", "今回は必要ない"],
  ["later", "あとで確認"],
]);

const VALID_LABELS = new Set(CHECKLIST_STATUSES);

/** 旧表記（「確認した」等）や内部IDを正本の日本語ラベルへ安全に正規化する */
export function normalizeStatus(raw) {
  if (!raw || typeof raw !== "string") return "未確認";
  if (STATUS_ALIASES.has(raw)) return STATUS_ALIASES.get(raw);
  if (VALID_LABELS.has(raw)) return raw;
  return "未確認";
}

/** 制度単位の進捗キーを生成（procedureId を渡す場合は4要素キーも対応） */
export function getProgressKey(muniId, programId, checklistItemId, procedureId = "") {
  const m = muniId && muniId !== "unknown" ? muniId : "common";
  const p = programId || "general";
  const c = checklistItemId || "item";
  return procedureId ? `${m}::${p}::${c}::${procedureId}` : `${m}::${p}::${c}`;
}

/** 新形式キー（3要素または4要素）かどうかを判定 */
export function isV3ProgressKey(key) {
  if (typeof key !== "string") return false;
  const parts = key.split("::");
  return parts.length === 3 || parts.length === 4;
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
    const normalized = normalizeStatus(v);
    if (isV3ProgressKey(k)) {
      checklistStatus[k] = normalized;
    } else if (v && normalized !== "未確認") {
      legacyChecklistRecords[k] = { ...(legacyChecklistRecords[k] || {}), status: normalized };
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

/** ステータスが完了・不要扱い（優先行動・締切件数・確認日から外す対象）か */
export function isCompletedOrSkippedStatus(status) {
  const n = normalizeStatus(status);
  return n === "手続き完了" || n === "今回は必要ない";
}

/** ステータスが申請済み以降（申請後支援を表示すべき対象）か */
export function isPostApplicationStatus(status) {
  const n = normalizeStatus(status);
  return n === "申請済み" || n === "追加書類提出待ち" || n === "結果待ち" || n === "手続き完了";
}

function getTodayJstYmd(now = new Date()) {
  if (typeof now === "string" && /^\d{4}-\d{2}-\d{2}$/.test(now)) return now;
  const date = now instanceof Date ? now : new Date(now);
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/**
 * ホーム・チェックリスト・相談用シート・印刷プレビューで完全共通利用する進捗集計。
 * 完了済み・不要の項目は締切件数および次回確認日から確実に除外し、過去日は次回確認日にしない。
 */
export function calculateProgress(rows, statusMap = {}, nextDatesMap = {}, now = new Date()) {
  const todayYmd = getTodayJstYmd(now);
  const summary = {
    totalRows: 0,
    targetCount: 0,
    completedCount: 0,
    reviewedCount: 0,
    consultingCount: 0,
    preparingCount: 0,
    appliedCount: 0,
    waitingCount: 0,
    actionNeededCount: 0,
    unconfirmedCount: 0,
    skippedCount: 0,
    closingSoonCount: 0,
    nextConfirmDate: "",
    overdueConfirmCount: 0,
  };

  const futureConfirmDates = [];

  for (const row of rows) {
    summary.totalRows++;
    const st = normalizeStatus(statusMap[row.key] || "未確認");

    // 今回は必要ない：母数・締切件数・確認日からすべて除外
    if (st === "今回は必要ない") {
      summary.skippedCount++;
      continue;
    }

    summary.targetCount++;
    const isComplete = st === "手続き完了" || (row.completeOnApplied && st === "申請済み");
    if (isComplete) {
      summary.completedCount++;
      continue; // 完了済み：締切件数・確認日候補から除外
    }

    // 未完了・不要でない対象のみ締切件数と次回確認日を集計
    if (row.hasClosingSoon) summary.closingSoonCount++;
    const dt = nextDatesMap[row.key] || "";
    if (dt && /^\d{4}-\d{2}-\d{2}$/.test(dt)) {
      if (dt < todayYmd) summary.overdueConfirmCount++;
      else futureConfirmDates.push(dt);
    }

    if (st === "確認済み") summary.reviewedCount++;
    else if (st === "相談中") summary.consultingCount++;
    else if (st === "書類準備中") summary.preparingCount++;
    else if (st === "申請済み") summary.appliedCount++;
    else if (st === "追加書類提出待ち") summary.actionNeededCount++;
    else if (st === "結果待ち") summary.waitingCount++;
    else summary.unconfirmedCount++;
  }

  futureConfirmDates.sort();
  summary.nextConfirmDate = futureConfirmDates[0] || "";
  return summary;
}
