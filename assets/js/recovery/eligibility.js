// わたしの生活再建ナビ：説明可能な候補抽出・地域分離・JST期限判定エンジン
// ・生成AIや根拠のないスコアリングは使用しない
// ・他自治体の電話番号や専用ページを絶対に出さない
// ・日時・締切時刻（例：17:00）を日本時間（Asia/Tokyo）で判定する

const UNKNOWN_VALUES = new Set(["", "unknown", "unassessed", "applying", "prefer_not"]);
const MUNI_LABELS = {
  uto: "宇土市",
  uki: "宇城市",
  hikawa: "氷川町",
  yatsushiro: "八代市",
  kumamoto: "熊本市",
  other: "その他の対象市町村",
  unknown: "未選択・分からない",
};

const NEED_LABELS = {
  repair: "住宅を修理したい",
  demolish: "住宅を解体したい",
  housing: "住む場所を探したい",
  money: "生活費が不足している",
  tax: "税金・保険料の支払いが難しい",
  goods: "家具・家電・生活用品が必要",
  waste: "災害ごみ・片付け",
  water: "水道・井戸・生活用水",
  documents: "り災証明書・申請手続き",
  health: "健康・医療",
  care: "高齢者・介護",
  child: "子育て・学校",
  work: "仕事・雇用",
  business: "事業再開",
  agriculture: "農業・漁業",
  community: "人とのつながり・移動・買い物",
  no_advisor: "相談できる相手がいない",
  unknown: "何から始めればよいか分からない",
};

const HOUSEHOLD_LABELS = {
  child: "子どもがいる",
  senior: "高齢の家族がいる",
  care_needed: "介護や生活上の配慮が必要な方がいる",
  alone: "ひとり暮らし",
  business: "事業を営んでいる",
  agriculture: "農業・漁業を営んでいる",
};

const LIVING_LABELS = {
  home: "被災した自宅（在宅）",
  temp_prefab: "建設型仮設住宅",
  temp_rental: "みなし仮設住宅",
  private_rental: "民間賃貸住宅",
  relative_home: "親族・知人宅",
  shelter: "避難所",
  other: "その他・分からない",
};

export function getMunicipalityLabel(muniId) {
  return MUNI_LABELS[muniId] || "対象地域未選択";
}

export function getNeedLabel(needId) {
  return NEED_LABELS[needId] || needId;
}

export function getLivingLabel(livingId) {
  return LIVING_LABELS[livingId] || "未選択";
}

import { getProgressKey, isCompletedOrSkippedStatus, isPostApplicationStatus, normalizeStatus } from "./progress.js?v=20261227-1";
import {
  APPLICATION_DEADLINE_TYPES,
  DOCS_OR_COMPLETION_TYPES,
  ONGOING_SERVICE_TYPES,
  toJstYmd,
  diffJstDays,
  formatDeadlineTime,
  toIcsUtc,
  evaluateDeadline,
  deadlineAppliesToMunicipality,
  getNextActiveDeadline,
  buildMonthGrid,
} from "./deadline.js?v=20261227-1";

export {
  toJstYmd,
  diffJstDays,
  formatDeadlineTime,
  evaluateDeadline,
  deadlineAppliesToMunicipality,
  getNextActiveDeadline,
  buildMonthGrid,
};

/** 結果とカレンダーで共通利用する地域一致判定 */
export function matchesMunicipality(selectedMuni, targetIds) {
  const list = Array.isArray(targetIds) ? targetIds : [targetIds];
  if (!selectedMuni || selectedMuni === "unknown") return true;
  if (selectedMuni === "other") return list.includes("other");
  return list.includes(selectedMuni);
}

/** 選択自治体に合わせた窓口・リンクを解決し、他自治体専用情報の混入を防ぐ */
export function resolveProgramForMunicipality(program, selectedMuni) {
  const override = (selectedMuni && program.byMunicipality && program.byMunicipality[selectedMuni]) || null;
  if (override) {
    return {
      ...program,
      contactName: override.contactName || program.contactName,
      phone: override.phone !== undefined ? override.phone : program.phone,
      guideUrl: override.guideUrl || program.officialUrl,
      guideLabel: override.guideLabel || program.officialLinkLabel || "よか隊ネットの解説を見る",
      externalUrl: override.officialUrl || program.externalUrl || "",
      externalLabel: override.officialLabel || program.externalLabel || "自治体の公式情報を見る",
    };
  }
  return {
    ...program,
    guideUrl: program.officialUrl,
    guideLabel: program.officialLinkLabel || "よか隊ネットの解説を見る",
    externalUrl: program.externalUrl || "",
    externalLabel: program.externalLabel || "自治体の公式情報を見る",
  };
}

/** 注意事項の重要度分類（critical は折りたたまず必ず表示） */
export function getCautionTier(program) {
  const c = String(program?.caution || "");
  if (!c) return "none";
  if (program?.supportType === "相談" && !/期限|対象外|併用/.test(c)) return "reference";
  if (/契約前|着工前|支払い前|解体前|併用|対象外|必着|悪質|前払い|返済が必要/.test(c)) return "critical";
  return "important";
}

/** 固定 status と現在時刻（JST）の期限データを統合して実効状態を返す（申請方法別・次回未定・申請後手続き対応） */
export function resolveEffectiveStatus(program, deadlines = [], now = new Date(), municipalityId = "") {
  const baseFlags = {
    canApplyNew: false,
    canConsult: program.supportType === "相談" || program.status === "consult",
    canSubmitAdditionalDocuments: false,
    canRequestReissue: false,
    hasActiveApplicationDeadline: false,
    hasActivePostApplicationDeadline: false,
  };

  if (program.status === "closed") {
    return {
      ...baseFlags,
      css: "closed",
      label: "受付終了",
      isOpenForNew: false,
      hasPostApplicationProcedures: false,
      availableProcedures: [],
      nextAppDeadline: null,
      nextOtherDeadline: null,
      extraNote: "",
    };
  }
  if (program.status === "checking") {
    return {
      ...baseFlags,
      css: "checking",
      label: "最新情報を確認中",
      isOpenForNew: false,
      hasPostApplicationProcedures: false,
      availableProcedures: [],
      nextAppDeadline: null,
      nextOtherDeadline: null,
      extraNote: "",
    };
  }

  const scoped = deadlines
    .filter((d) => d.programId === program.programId)
    .filter((d) => deadlineAppliesToMunicipality(d, municipalityId));

  const appDls = scoped.filter((d) => APPLICATION_DEADLINE_TYPES.has(d.deadlineType) && d.officialStatus !== "tbd");
  const tbdDls = scoped.filter((d) => d.officialStatus === "tbd");
  const ongoingDls = scoped.filter((d) => ONGOING_SERVICE_TYPES.has(d.deadlineType) && d.officialStatus === "ongoing");
  const otherDls = scoped.filter((d) => DOCS_OR_COMPLETION_TYPES.has(d.deadlineType));

  const evaluatedApp = appDls.map((d) => ({ dl: d, ev: evaluateDeadline(d, now) }));
  const activeApp = evaluatedApp
    .filter((x) => x.ev.isActive && x.dl.date)
    .sort((a, b) => a.dl.date.localeCompare(b.dl.date));
  const expiredApp = evaluatedApp.filter((x) => !x.ev.isActive && x.dl.date);

  const activeOther = otherDls
    .map((d) => ({ dl: d, ev: evaluateDeadline(d, now) }))
    .filter((x) => x.ev.isActive && x.dl.date)
    .sort((a, b) => a.dl.date.localeCompare(b.dl.date));

  const nextOther = activeOther[0] || null;
  const hasPostApplicationProcedures = activeOther.length > 0;
  const isReissueDl = (d) => /再発行/.test(`${d.applicationStage || ""}${d.round || ""}${d.title || ""}`);
  const reissueDls = ongoingDls.filter(isReissueDl);
  const ongoingAppDls = ongoingDls.filter((d) => !isReissueDl(d));
  const canRequestReissue = reissueDls.length > 0;
  const hasOngoingApplication = ongoingAppDls.length > 0;
  const flags = {
    canApplyNew: activeApp.length > 0 || hasOngoingApplication,
    canConsult: program.supportType === "相談" || program.status === "consult" || ongoingDls.length > 0,
    canSubmitAdditionalDocuments: activeOther.some((x) => x.dl.deadlineType === "不足書類提出期限"),
    canRequestReissue,
    hasActiveApplicationDeadline: activeApp.length > 0,
    hasActivePostApplicationDeadline: hasPostApplicationProcedures,
  };

  const extraNoteParts = [];
  if (expiredApp.length > 0 && activeApp.length > 0) {
    const exp = expiredApp[expiredApp.length - 1].dl;
    const nxt = activeApp[0].dl;
    const nxtTime = formatDeadlineTime(nxt);
    extraNoteParts.push(`${exp.round || exp.title}の期限は経過しましたが、${nxt.round || nxt.applicationMethod || nxt.title}は ${nxt.date}${nxtTime ? ` ${nxtTime}` : ""} まで受け付けています。`);
  } else if (expiredApp.length > 0 && activeApp.length === 0 && hasOngoingApplication) {
    const exp = expiredApp[expiredApp.length - 1].dl;
    const ong = ongoingAppDls[0];
    extraNoteParts.push(`${exp.round || exp.title}の受付は終了しましたが、${ong.title || ong.round}は引き続き新規で申し込めます。`);
  } else if (expiredApp.length > 0 && activeApp.length === 0 && canRequestReissue) {
    extraNoteParts.push("新規申請の期限は経過しましたが、証明書の再発行については引き続き窓口へご相談できます。");
  }
  if (ongoingDls.length > 0 && activeApp.length > 0) {
    extraNoteParts.push(`${ongoingDls.map((d) => d.round || d.title).join("・")}は新規申請期限後も引き続き相談できます。`);
  }
  if (nextOther) {
    extraNoteParts.push(`※既に申請済みの方の${nextOther.dl.deadlineType}は ${nextOther.dl.date} です（新規申請の締切ではありません）。`);
  }
  const extraNote = extraNoteParts.join(" ");

  const availableProcedures = [
    ...activeApp.map((x) => ({ type: "application", dl: x.dl, ev: x.ev })),
    ...ongoingAppDls.map((d) => ({ type: "ongoing", dl: d, ev: { css: "open", label: "随時受付中", isActive: true, remainingDays: null } })),
    ...reissueDls.map((d) => ({ type: "reissue", dl: d, ev: { css: "open", label: "再発行可能", isActive: true, remainingDays: null } })),
  ];

  // 新規申請系の期限が登録されており、有効なものがある場合
  if (activeApp.length > 0) {
    const next = activeApp[0];
    if (program.status === "consult" && next.ev.css === "open") {
      return { ...flags, css: "consult", label: "事前相談が必要", isOpenForNew: true, hasPostApplicationProcedures, availableProcedures, nextAppDeadline: next, nextOtherDeadline: nextOther, extraNote };
    }
    return { ...flags, css: next.ev.css, label: next.ev.label, isOpenForNew: true, hasPostApplicationProcedures, availableProcedures, nextAppDeadline: next, nextOtherDeadline: nextOther, extraNote };
  }

  // 期限付き募集は終了したが、新規申込可能な随時募集が続いている場合
  if (hasOngoingApplication) {
    return {
      ...flags,
      canApplyNew: true,
      css: "open",
      label: "随時受付中",
      isOpenForNew: true,
      hasPostApplicationProcedures,
      availableProcedures,
      nextAppDeadline: null,
      nextOtherDeadline: nextOther,
      extraNote,
    };
  }

  // 新規申請はすべて経過したが、再発行のみ残っている場合（新規申請可能とは扱わない）
  if (reissueDls.length > 0) {
    return {
      ...flags,
      canApplyNew: false,
      css: "upcoming",
      label: "再発行のみ受付",
      isOpenForNew: false,
      hasPostApplicationProcedures,
      availableProcedures,
      nextAppDeadline: null,
      nextOtherDeadline: nextOther,
      extraNote,
    };
  }

  // 過去の募集回が経過し、次回募集が「未定」として登録されている場合
  if (tbdDls.length > 0) {
    const lastRound = expiredApp.length > 0 ? expiredApp[expiredApp.length - 1].dl.round : "";
    const nextRound = tbdDls[0].round || "次回募集";
    const tbdNote = lastRound
      ? `${lastRound}の受付期限は経過しました。${nextRound}の申請期限は現在未定です。`
      : `${nextRound}の申請期限は現在未定です。`;
    return {
      ...flags,
      css: "upcoming",
      label: "次回未定",
      isOpenForNew: false,
      nextRoundTbd: true,
      hasPostApplicationProcedures,
      availableProcedures,
      nextAppDeadline: null,
      nextOtherDeadline: nextOther,
      extraNote: [tbdNote, extraNote].filter(Boolean).join(" "),
    };
  }

  // 新規申請系の期限が登録されているが、すべて経過・終了している場合
  if (evaluatedApp.length > 0) {
    return { ...flags, css: "checking", label: "期限経過・延長確認中", isOpenForNew: false, hasPostApplicationProcedures, availableProcedures, nextAppDeadline: null, nextOtherDeadline: nextOther, extraNote };
  }

  // この地域向けの期限が未登録の場合（制度の性質に応じて表示）
  if (program.supportType === "相談") {
    return { ...flags, canApplyNew: false, css: "open", label: "相談窓口", isOpenForNew: true, hasPostApplicationProcedures, availableProcedures, nextAppDeadline: null, nextOtherDeadline: nextOther, extraNote, deadlineMissing: true };
  }
  if (program.status === "consult") {
    return { ...flags, css: "consult", label: "事前相談が必要", isOpenForNew: true, hasPostApplicationProcedures, availableProcedures, nextAppDeadline: null, nextOtherDeadline: nextOther, extraNote, deadlineMissing: true };
  }
  return { ...flags, css: "unknown", label: "期限未確認", isOpenForNew: true, hasPostApplicationProcedures, availableProcedures, nextAppDeadline: null, nextOtherDeadline: nextOther, extraNote, deadlineMissing: true };
}

/** 利用者の進捗状態に応じて「次に行うこと」とボタン名称を動的に返す */
export function resolveNextAction(entry, progressStatus = "未確認") {
  const st = normalizeStatus(progressStatus);
  const p = entry.program;
  const eff = entry.effectiveStatus || {};

  if (st === "手続き完了") {
    return { text: "完了記録を確認する", buttonLabel: "完了記録を見る", deadline: null };
  }
  if (st === "追加書類提出待ち") {
    const dl = eff.nextOtherDeadline || eff.nextAppDeadline;
    return {
      text: "不足書類の提出期限と提出先を確認する",
      buttonLabel: "不足書類を確認する",
      deadline: dl,
    };
  }
  if (st === "申請済み") {
    if (eff.nextOtherDeadline) {
      return { text: "申請後に必要な追加書類・完了期限を確認する", buttonLabel: "追加書類を確認する", deadline: eff.nextOtherDeadline };
    }
    return { text: "担当窓口と申請後の確認事項を見る", buttonLabel: "申請状況を確認する", deadline: null };
  }
  if (st === "結果待ち") {
    return { text: "担当窓口と申請後の確認事項を見る", buttonLabel: "窓口を確認する", deadline: eff.nextOtherDeadline || null };
  }
  if (eff.canRequestReissue && !eff.canApplyNew) {
    return { text: "証明書の再発行・紛失時の手続きを担当窓口で確認する", buttonLabel: "再発行の案内を見る", deadline: null };
  }
  if (p.status === "consult") {
    return { text: "事前予約と申請に必要な書類を確認する", buttonLabel: "必要書類・詳細を見る", deadline: eff.nextAppDeadline || null };
  }
  return { text: p.firstStep, buttonLabel: "必要書類・詳細を見る", deadline: eff.nextAppDeadline || null };
}

/** 説明可能な優先順位で「まず確認すること」を最大3件選ぶ（地域未選択の限定参考を除外・申請後期限を優先比較） */
export function rankPriorityActions(groups, answers = {}, savedIds = [], progressStatusMap = {}) {
  const muni = answers.municipality || "unknown";
  const doneSet = new Set(Array.isArray(answers.done) ? answers.done : []);
  const savedSet = new Set(savedIds);
  const candidates = [...groups.A, ...groups.B, ...groups.C, ...groups.D, ...groups.F].filter((e) => {
    // 地域未選択時は、特定自治体限定の参考制度を優先行動に絶対に入れない
    if (e.isLocalReference) return false;
    const progKey = getProgressKey(muni, e.program.programId, e.program.checklistId || "item");
    const st = normalizeStatus(progressStatusMap[progKey] || "未確認");
    if (isCompletedOrSkippedStatus(st)) return false;
    if (e.program.programId === "common-risai-certificate" && doneSet.has("risai_received")) return false;
    // 申請済み・追加書類提出待ちで申請後手続きがある場合は新規締切後でも優先行動に残す
    if (isPostApplicationStatus(st) && (e.effectiveStatus.hasPostApplicationProcedures || st === "追加書類提出待ち")) return true;
    return e.effectiveStatus.isOpenForNew;
  });

  const actionInfo = (e) => {
    const progKey = getProgressKey(muni, e.program.programId, e.program.checklistId || "item");
    const st = normalizeStatus(progressStatusMap[progKey] || "未確認");
    const nextAct = resolveNextAction(e, st);
    const activeDl = nextAct.deadline || e.nextDeadline;
    const rem = activeDl?.ev?.remainingDays ?? null;
    return { st, nextAct, activeDl, rem };
  };

  const reasonFor = (e, info) => {
    if (info.rem === 0) {
      const t = formatDeadlineTime(info.activeDl?.dl);
      return t ? `本日締切（${t}）` : "本日締切";
    }
    if (info.st === "追加書類提出待ち" || (isPostApplicationStatus(info.st) && e.effectiveStatus.hasPostApplicationProcedures)) {
      return info.rem !== null && info.rem <= 30
        ? `不足書類の提出まであと${info.rem}日`
        : "不足書類の提出など申請後の対応が必要";
    }
    if (info.rem !== null && info.rem <= 30) {
      return `締切まであと${info.rem}日`;
    }
    if (e.program.status === "consult") return "契約・工事前の確認が必要";
    if (e.program.programId === "common-risai-certificate") return "他の申請に必要な証明書";
    if (savedSet.has(e.program.programId)) return "あとで確認するため保存済み";
    return "現在の回答内容に関連する手続き";
  };

  candidates.sort((a, b) => {
    const ia = actionInfo(a);
    const ib = actionInfo(b);
    const remA = ia.rem ?? 9999;
    const remB = ib.rem ?? 9999;
    const urgentA = remA <= 30 ? 0 : 1;
    const urgentB = remB <= 30 ? 0 : 1;
    if (urgentA !== urgentB) return urgentA - urgentB;
    if (remA !== remB) return remA - remB;
    const postA = ia.st === "追加書類提出待ち" ? 0 : 1;
    const postB = ib.st === "追加書類提出待ち" ? 0 : 1;
    if (postA !== postB) return postA - postB;
    const preA = a.program.programId === "common-risai-certificate" ? 0 : 1;
    const preB = b.program.programId === "common-risai-certificate" ? 0 : 1;
    if (preA !== preB) return preA - preB;
    const conA = a.program.status === "consult" ? 0 : 1;
    const conB = b.program.status === "consult" ? 0 : 1;
    if (conA !== conB) return conA - conB;
    const savA = savedSet.has(a.program.programId) ? 0 : 1;
    const savB = savedSet.has(b.program.programId) ? 0 : 1;
    return savA - savB;
  });

  return candidates.slice(0, 3).map((e) => {
    const info = actionInfo(e);
    return { ...e, priorityReason: reasonFor(e, info), nextAction: info.nextAct };
  });
}

/** 互換用ラッパー（旧2要素キー） */
export function getChecklistKey(itemId, muniId = "") {
  const scope = muniId && muniId !== "unknown" ? muniId : "common";
  return `${scope}::${itemId}`;
}

/** 回答の矛盾（例：「まだ何もしていない」と「り災証明申請済み」）を検出する */
export function detectAnswerContradictions(answers) {
  const done = Array.isArray(answers.done) ? answers.done : [];
  const damage = answers.damage || "";
  const warnings = [];
  if (done.includes("none") && done.some((x) => x !== "none" && x !== "unknown")) {
    warnings.push("「まだ何もしていない」と他の手続き完了が両方選ばれています。該当する内容をご確認ください。");
  }
  if (done.includes("risai_received") && (damage === "unassessed" || damage === "applying")) {
    warnings.push("「り災証明書の受取り」と「まだ被害認定を受けていない／申請中」が両方選ばれています。証明書の判定内容をご確認ください。");
  }
  return warnings;
}

/** 決定論的な制度候補抽出 */
export function matchPrograms(answers, programs, deadlines = [], now = new Date()) {
  const muni = answers.municipality || "unknown";
  const damage = answers.damage || "unknown";
  const ownership = answers.ownership || "unknown";
  const living = answers.living || "";
  const needs = Array.isArray(answers.needs) ? answers.needs : [];
  const household = Array.isArray(answers.household) ? answers.household : [];
  const done = new Set(Array.isArray(answers.done) ? answers.done : []);

  const groups = { A: [], B: [], C: [], D: [], E: [], F: [] };
  const muniLabel = getMunicipalityLabel(muni);
  const hasMuni = muni && muni !== "unknown";

  for (const rawProgram of programs) {
    if (!matchesMunicipality(muni, rawProgram.municipalityIds)) continue;
    // 自治体未選択時は、共通制度を優先（地域限定制度は地域参考としてC/分離）
    const isUnselectedLocal = !hasMuni && !rawProgram.isCommon;

    const p = resolveProgramForMunicipality(rawProgram, muni);
    const effectiveStatus = resolveEffectiveStatus(rawProgram, deadlines, now, muni);
    const nextDl = effectiveStatus.nextAppDeadline;
    const reasons = [];
    const checks = [];

    const matchedNeeds = needs.filter((n) => p.needs.includes(n));
    const matchedHousehold = household.filter((h) => p.household.includes(h));
    const isAllUnknown = (needs.length === 0 || needs.includes("unknown")) && damage === "unknown";
    const isShelterHousing = living === "shelter" && p.needs.includes("housing");

    if (matchedNeeds.length > 0) {
      const needText = matchedNeeds.map((n) => `「${getNeedLabel(n)}」`).join("・");
      reasons.push(`${hasMuni ? `${muniLabel}で` : ""}${needText}を選ばれたため、関連制度としてご案内しています。`);
    } else if (isShelterHousing) {
      reasons.push("現在「避難所」で生活されているため、住まいの確保に関する制度としてご案内しています。");
    } else if (matchedHousehold.length > 0) {
      const hhText = matchedHousehold.map((h) => `「${HOUSEHOLD_LABELS[h] || h}」`).join("・");
      reasons.push(`世帯の状況で${hhText}を選ばれたため、関連する制度としてご案内しています。`);
    } else if (p.programId === "common-risai-certificate" || p.programId === "common-general-consultation") {
      reasons.push(
        p.programId === "common-risai-certificate" && done.has("risai_received")
          ? "り災証明書は受取済みと回答されています。内容変更や再発行が必要な場合の参考として表示しています。"
          : "まず確認しておきたい基本的な手続き・相談窓口です。"
      );
    } else if (isAllUnknown && p.programId === "common-seikatsu-saiken") {
      reasons.push("状況がまだ分からない場合でも確認しておきたい主要制度です。");
    } else {
      continue;
    }

    // 現在の生活場所（living）に応じた補足
    if (living === "home" && (p.category === "home" || p.supportType === "相談")) {
      checks.push("在宅避難（被災した自宅での生活）の方でも、条件を満たせば対象となる制度や相談窓口があります。");
    }
    if ((living === "temp_prefab" || living === "temp_rental") && p.needs.includes("repair")) {
      checks.push("仮設住宅・みなし仮設住宅に入居中の場合、住宅の応急修理制度との併用制限がないか必ず窓口でご確認ください。");
    }

    // 既に済ませた手続き（done）に応じた補足
    if (p.programId === "common-risai-certificate" && done.has("risai_applied") && !done.has("risai_received")) {
      checks.push("り災証明書は申請済みのため、調査・受取予定を窓口でご確認ください。");
    }
    if (p.needs.includes("repair") && done.has("repair_consulted")) {
      checks.push("住宅修理の相談済みと回答されています。見積書や契約前確認の進捗を担当窓口と続けてご確認ください。");
    }
    if (p.needs.includes("demolish") && done.has("demolish_consulted")) {
      checks.push("解体の相談済みと回答されています。予約番号や必要書類の期限をご確認ください。");
    }
    if (p.needs.includes("housing") && done.has("temp_consulted")) {
      checks.push("仮設住宅の相談済みと回答されています。募集回や必要書類の提出期限をご確認ください。");
    }

    if (p.requiresDamageGrade && UNKNOWN_VALUES.has(damage)) {
      checks.push("り災証明書の被害判定が確認できたら、対象条件を照合してください。");
    } else if (p.requiresDamageGrade && !p.damageGrades.includes(damage)) {
      checks.push("被害判定の区分が一般的な案内と異なる場合があります。例外条件がないか担当窓口へご確認ください。");
    }

    if (ownership === "rental" && p.ownership.includes("rental") && p.category === "home") {
      checks.push("賃貸住宅にお住まいの場合、所有者の同意や資力要件の確認が必要な場合があります。");
    } else if (!UNKNOWN_VALUES.has(ownership) && !p.ownership.includes(ownership)) {
      checks.push("住まいの所有状況について追加の確認が必要です。");
    }

    if (p.status === "consult") {
      checks.push("契約・工事・支払いの前に、担当窓口への事前相談が必要です。");
    }

    if (isUnselectedLocal) {
      checks.push(`この制度は${rawProgram.municipalityIds.map(getMunicipalityLabel).join("・")}限定の参考情報です。`);
    }

    if (effectiveStatus.extraNote) {
      checks.push(effectiveStatus.extraNote);
    }

    const entry = { program: p, reasons, checks, nextDeadline: nextDl, effectiveStatus, isLocalReference: isUnselectedLocal };

    if (!effectiveStatus.isOpenForNew && (p.status === "closed" || effectiveStatus.css === "closed")) {
      groups.E.push(entry);
    } else if (!effectiveStatus.isOpenForNew && effectiveStatus.css === "checking") {
      groups.F.push(entry);
    } else if (p.status === "checking") {
      groups.F.push(entry);
    } else if (isUnselectedLocal) {
      groups.C.push(entry);
    } else if (p.programId === "common-risai-certificate" && done.has("risai_received")) {
      groups.D.push(entry);
    } else if (p.supportType === "相談") {
      groups.D.push(entry);
    } else if (p.requiresDamageGrade && !UNKNOWN_VALUES.has(damage) && !p.damageGrades.includes(damage)) {
      groups.C.push(entry);
    } else if (p.priority === "urgent" || (nextDl && nextDl.ev.remainingDays !== null && nextDl.ev.remainingDays <= 30)) {
      groups.A.push(entry);
    } else if (checks.length > 0) {
      groups.C.push(entry);
    } else {
      groups.B.push(entry);
    }
  }

  const uniqueIds = new Set(Object.values(groups).flat().map((e) => e.program.programId));
  return { groups, totalUnique: uniqueIds.size, contradictions: detectAnswerContradictions(answers) };
}

/** 終了・過去予定・未定・他自治体予定を除外して公開期限のみを ICS 出力する */
export function buildIcsCalendar(deadlines, now = new Date(), options = {}) {
  const { alarmDays = null, municipalityId = null } = options;
  const esc = (s) => String(s || "").replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\r?\n/g, "\\n");
  const stamp = (now instanceof Date ? now : new Date(now)).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Yokatai Net Kumamoto//My Recovery Nav//JA",
    "CALSCALE:GREGORIAN",
  ];
  for (const d of deadlines) {
    if (municipalityId !== null && !deadlineAppliesToMunicipality(d, municipalityId)) continue;
    const ev = evaluateDeadline(d, now);
    if (!ev.isActive || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) continue;
    const id = d.deadlineId || d.id;
    const muniName = d.scope === "common" ? "県内共通" : getMunicipalityLabel(d.municipalityId);
    const fullUrl = d.url && d.url.startsWith("http") ? d.url : `https://www.yokatainet.jp/${d.url || "my-recovery.html"}`;
    const desc = `自治体: ${muniName} / 区分: ${d.deadlineType} / 公式ページで最新情報をご確認ください（端末へ登録後、制度変更は自動更新されません）`;

    lines.push("BEGIN:VEVENT", `UID:${esc(id)}@yokatainet.jp`, `DTSTAMP:${stamp}`);
    if (d.endAt) {
      const endUtc = toIcsUtc(d.endAt);
      const startMs = Date.parse(d.endAt) - 3_600_000;
      const startUtc = Number.isNaN(startMs) ? "" : new Date(startMs).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
      if (startUtc && endUtc) {
        lines.push(`DTSTART:${startUtc}`, `DTEND:${endUtc}`);
      } else {
        lines.push(`DTSTART;VALUE=DATE:${d.date.replace(/-/g, "")}`);
      }
    } else {
      lines.push(`DTSTART;VALUE=DATE:${d.date.replace(/-/g, "")}`);
    }
    lines.push(
      `SUMMARY:${esc(d.title)}`,
      `DESCRIPTION:${esc(desc)}`,
      `URL:${esc(fullUrl)}`
    );
    if (Number.isFinite(alarmDays) && alarmDays > 0) {
      lines.push(
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${esc(`${d.title}（${alarmDays}日前）`)}`,
        `TRIGGER:-P${alarmDays}D`,
        "END:VALARM"
      );
    }
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
