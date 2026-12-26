// わたしの生活再建ナビ：共通 ViewModel 生成モジュール
// ホーム・優先行動・制度カード・チェックリスト・カレンダー・相談用シート・印刷プレビューが
// すべて同一の基準日時・同一の判定結果・同一の集計結果を参照することで画面間の矛盾を構造的に解消する。

import {
  matchPrograms,
  getMunicipalityLabel,
  formatDeadlineTime,
  resolveNextAction,
  deadlineAppliesToMunicipality,
  evaluateDeadline,
  getCautionTier,
} from "./eligibility.js?v=20261227-1";
import {
  getProgressKey,
  normalizeStatus,
  isCompletedOrSkippedStatus,
  isPostApplicationStatus,
  calculateProgress,
} from "./progress.js?v=20261227-1";

/** 市民向けのやさしい行動見出しを本人状態・制度状態から決定する */
export function resolveActionHeading(userStatus, effectiveStatus = {}) {
  const st = normalizeStatus(userStatus);
  if (st === "手続き完了") return "完了した手続き";
  if (st === "追加書類提出待ち") return "今、必要なこと";
  if (st === "結果待ち") return "結果の確認方法";
  if (st === "申請済み") return "申請後に確認すること";
  if (st === "書類準備中") return "準備する書類";
  if (st === "相談中") return "相談時に確認すること";
  if (effectiveStatus.canRequestReissue && !effectiveStatus.canApplyNew) return "再発行について";
  if (effectiveStatus.css === "closed" || effectiveStatus.label === "受付終了") return "現在の相談方法";
  return "最初にすること";
}

/** 市民向けのやさしい状態ラベル */
export function toCitizenStatusLabel(label) {
  switch (label) {
    case "期限経過・延長確認中":
      return "掲載期限経過（現在の受付状況を窓口へご確認ください）";
    case "受付終了":
      return "新しい申請の受付は終了しています";
    case "期限未確認":
      return "期限を確認できていません";
    default:
      return label;
  }
}

/** 市民向けの進捗ラベル */
export function toCitizenProgressLabel(status) {
  const st = normalizeStatus(status);
  if (st === "追加書類提出待ち") return "追加で提出する書類があります";
  return st;
}

/**
 * 全画面共通の ViewModel を構築する。
 */
export function buildRecoveryViewModel({
  answers = {},
  programs = [],
  deadlines = [],
  checklistStatus = {},
  checklistNextDates = {},
  savedProgramIds = [],
  now = new Date(),
} = {}) {
  const muni = answers.municipality || "unknown";
  const municipalityConfirmed = Boolean(muni && muni !== "unknown");
  const muniLabel = municipalityConfirmed ? getMunicipalityLabel(muni) : "未選択";
  const savedSet = new Set(Array.isArray(savedProgramIds) ? savedProgramIds : []);
  const doneSet = new Set(Array.isArray(answers.done) ? answers.done : []);

  const { groups, contradictions } = matchPrograms(answers, programs, deadlines, now);
  const rawEntries = Object.values(groups).flat();

  // 各制度に統一メタ情報（対象判定・進捗・状況別行動・実効対応期限）を付与
  const enriched = rawEntries.map((e) => {
    const p = e.program;
    const eff = e.effectiveStatus;
    const progressKey = getProgressKey(muni, p.programId, p.checklistId || "item");
    const userStatus = normalizeStatus(checklistStatus[progressKey] || "未確認");
    const hasUserHistory = userStatus !== "未確認" || Boolean(checklistNextDates[progressKey]);
    const isSaved = savedSet.has(p.programId);
    const isRegionalReference = Boolean(e.isLocalReference);
    const isClosedWithoutHistory = eff.css === "closed" && !hasUserHistory;
    const isReissueOnly = Boolean(eff.canRequestReissue && !eff.canApplyNew);

    // 状況別の次の行動・対応期限（全画面共通）
    const nextAction = resolveNextAction(e, userStatus);
    const actionDeadline = nextAction.deadline || (isPostApplicationStatus(userStatus) ? eff.nextOtherDeadline : eff.nextAppDeadline) || null;
    const actionRemainingDays = actionDeadline?.ev?.remainingDays ?? null;
    const isClosingSoon = Boolean(
      !isCompletedOrSkippedStatus(userStatus) &&
      !isRegionalReference &&
      !isClosedWithoutHistory &&
      actionDeadline &&
      actionDeadline.ev.isActive &&
      actionRemainingDays !== null &&
      actionRemainingDays <= 30
    );

    const actionHeading = resolveActionHeading(userStatus, eff);
    const requiredDocuments = isReissueOnly
      ? ["本人確認書類（再発行に必要な書類は担当窓口へご確認ください）"]
      : (Array.isArray(p.documents) ? p.documents : []);

    // 本人向けチェックリスト対象判定（地域限定参考・未利用の受付終了・再発行のみ未利用は除外）
    const isEligibleForChecklist =
      !isRegionalReference &&
      !isClosedWithoutHistory &&
      !(isReissueOnly && !hasUserHistory && !isSaved);

    const isEligibleForSummary =
      eff.isOpenForNew ||
      eff.hasPostApplicationProcedures ||
      eff.canRequestReissue ||
      eff.canConsult ||
      isPostApplicationStatus(userStatus) ||
      isSaved;

    const isEligibleForPriority =
      !isRegionalReference &&
      !isCompletedOrSkippedStatus(userStatus) &&
      !(p.programId === "common-risai-certificate" && doneSet.has("risai_received") && !isReissueOnly) &&
      (isPostApplicationStatus(userStatus) && (eff.hasPostApplicationProcedures || userStatus === "追加書類提出待ち")
        ? true
        : (eff.isOpenForNew && !isClosedWithoutHistory));

    return {
      ...e,
      programId: p.programId,
      municipalityId: muni,
      progressKey,
      userStatus,
      citizenStatusLabel: toCitizenStatusLabel(eff.label),
      citizenProgressLabel: toCitizenProgressLabel(userStatus),
      hasUserHistory,
      isSaved,
      isRegionalReference,
      isClosedWithoutHistory,
      isReissueOnly,
      actionHeading,
      nextAction,
      effectiveActionDeadline: actionDeadline,
      effectiveActionDeadlineTime: actionDeadline ? formatDeadlineTime(actionDeadline.dl) : "",
      isClosingSoon,
      requiredDocuments,
      cautionTier: getCautionTier(p),
      isEligibleForChecklist,
      isEligibleForSummary,
      isEligibleForPriority,
    };
  });

  // 明確に分類（地域限定参考・未利用の受付終了を本人向け一覧から分離）
  const localReferencePrograms = enriched.filter((x) => x.isRegionalReference);
  const closedPrograms = enriched.filter((x) => !x.isRegionalReference && x.isClosedWithoutHistory);
  const checkingPrograms = enriched.filter((x) => !x.isRegionalReference && !x.isClosedWithoutHistory && x.effectiveStatus.css === "checking");
  const personalPrograms = enriched.filter((x) => !x.isRegionalReference && !x.isClosedWithoutHistory);

  // 優先行動（最大3件・地域限定参考や完了・不要・未利用の終了制度は絶対に入らない）
  const priorityCandidates = personalPrograms.filter((x) => x.isEligibleForPriority);
  priorityCandidates.sort((a, b) => {
    const remA = a.effectiveActionDeadline?.ev?.remainingDays ?? 9999;
    const remB = b.effectiveActionDeadline?.ev?.remainingDays ?? 9999;
    const urgA = remA <= 30 ? 0 : 1;
    const urgB = remB <= 30 ? 0 : 1;
    if (urgA !== urgB) return urgA - urgB;
    if (remA !== remB) return remA - remB;
    const postA = a.userStatus === "追加書類提出待ち" ? 0 : 1;
    const postB = b.userStatus === "追加書類提出待ち" ? 0 : 1;
    if (postA !== postB) return postA - postB;
    const preA = a.programId === "common-risai-certificate" ? 0 : 1;
    const preB = b.programId === "common-risai-certificate" ? 0 : 1;
    if (preA !== preB) return preA - preB;
    const conA = a.program.status === "consult" ? 0 : 1;
    const conB = b.program.status === "consult" ? 0 : 1;
    if (conA !== conB) return conA - conB;
    return (a.isSaved ? 0 : 1) - (b.isSaved ? 0 : 1);
  });

  const priorityActions = priorityCandidates.slice(0, 3).map((x) => {
    const rem = x.effectiveActionDeadline?.ev?.remainingDays ?? null;
    let priorityReason = "現在の回答内容に関連する手続き";
    if (rem === 0) priorityReason = x.effectiveActionDeadlineTime ? `本日締切（${x.effectiveActionDeadlineTime}）` : "本日締切";
    else if (x.userStatus === "追加書類提出待ち" || (isPostApplicationStatus(x.userStatus) && x.effectiveStatus.hasPostApplicationProcedures)) {
      priorityReason = rem !== null && rem <= 30 ? `不足書類の提出まであと${rem}日` : "追加で提出する書類があります";
    } else if (rem !== null && rem <= 30) priorityReason = `締切まであと${rem}日`;
    else if (x.program.status === "consult") priorityReason = "契約・工事前の確認が必要";
    else if (x.programId === "common-risai-certificate") priorityReason = "他の申請に必要な証明書";
    else if (x.isSaved) priorityReason = "あとで確認するため保存済み";
    return { ...x, priorityReason };
  });

  // 本人向けチェックリスト行と共通集計（ホーム・チェックリスト・相談用シートで100%一致）
  const checklistItems = personalPrograms.filter((x) => x.isEligibleForChecklist);
  const progressRows = checklistItems.map((x) => ({
    key: x.progressKey,
    hasClosingSoon: x.isClosingSoon,
    completeOnApplied: false,
  }));
  const progressSummary = calculateProgress(progressRows, checklistStatus, checklistNextDates, now);

  // 相談用シート候補＋条件変更で対象外になった保存済み制度を無言で消さない
  const consultationSheetCandidates = enriched.filter((x) => x.isEligibleForSummary);
  const matchedIdSet = new Set(enriched.map((x) => x.programId));
  const outOfScopeSavedPrograms = [...savedSet]
    .filter((id) => !matchedIdSet.has(id))
    .map((id) => programs.find((p) => p.programId === id))
    .filter(Boolean);

  // 本人向け期限一覧
  const calendarItems = deadlines
    .filter((d) => deadlineAppliesToMunicipality(d, muni))
    .map((d) => ({ dl: d, ev: evaluateDeadline(d, now) }));

  return {
    now,
    selectedMunicipality: muni,
    municipalityConfirmed,
    municipalityLabel: muniLabel,
    contradictions,
    personalPrograms,
    localReferencePrograms,
    closedPrograms,
    checkingPrograms,
    checklistItems,
    progressRows,
    progressSummary,
    priorityActions,
    consultationSheetCandidates,
    outOfScopeSavedPrograms,
    calendarItems,
    allEnriched: enriched,
    groups: {
      A: groups.A.map((e) => enriched.find((x) => x.programId === e.program.programId)).filter(Boolean),
      B: groups.B.map((e) => enriched.find((x) => x.programId === e.program.programId)).filter(Boolean),
      C: groups.C.map((e) => enriched.find((x) => x.programId === e.program.programId && !x.isRegionalReference)).filter(Boolean),
      D: groups.D.map((e) => enriched.find((x) => x.programId === e.program.programId)).filter(Boolean),
      F: checkingPrograms,
      E: closedPrograms,
    },
  };
}
