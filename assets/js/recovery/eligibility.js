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

/** JST の YYYY-MM-DD を返す */
export function toJstYmd(input = new Date()) {
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
  const date = input instanceof Date ? input : new Date(input);
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function diffJstDays(fromYmd, toYmd) {
  const toMs = (ymd) => {
    const [y, m, d] = ymd.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toMs(toYmd) - toMs(fromYmd)) / 86_400_000);
}

/** 期限オブジェクトを現在時刻（JST）基準で評価する */
export function evaluateDeadline(dl, now = new Date()) {
  const nowDate = now instanceof Date ? now : new Date(now);
  if (dl.officialStatus === "closed") return { css: "closed", label: "受付終了", isActive: false, remainingDays: null };
  if (dl.officialStatus === "tbd") return { css: "upcoming", label: "次回未定", isActive: false, remainingDays: null };
  if (dl.officialStatus === "checking") return { css: "checking", label: "最新情報確認中", isActive: false, remainingDays: null };

  // 正確な締切時刻（例: 2026-12-25T17:00:00+09:00）がある場合
  if (dl.endAt) {
    const endMs = Date.parse(dl.endAt);
    if (!Number.isNaN(endMs) && nowDate.getTime() > endMs) {
      return { css: "closed", label: "受付時刻経過", isActive: false, remainingDays: 0 };
    }
  }

  if (!dl.date) return { css: "open", label: "随時受付", isActive: true, remainingDays: null };

  const today = toJstYmd(nowDate);
  if (dl.startDate && diffJstDays(today, toJstYmd(dl.startDate)) > 0) {
    return { css: "upcoming", label: "受付開始前", isActive: false, remainingDays: diffJstDays(today, toJstYmd(dl.startDate)) };
  }
  const rem = diffJstDays(today, dl.date);
  if (rem < 0) return { css: "checking", label: "期限経過・延長確認中", isActive: false, remainingDays: rem };
  if (rem === 0) return { css: "closing", label: "本日締切", isActive: true, remainingDays: 0 };
  if (rem <= 3) return { css: "closing", label: "3日以内", isActive: true, remainingDays: rem };
  if (rem <= 7) return { css: "closing", label: "7日以内", isActive: true, remainingDays: rem };
  if (rem <= 30) return { css: "closing", label: "30日以内", isActive: true, remainingDays: rem };
  return { css: "open", label: "受付中", isActive: true, remainingDays: rem };
}

/** 複数回募集のある制度から、現在有効な次の締切を返す */
export function getNextActiveDeadline(programId, deadlines = [], now = new Date()) {
  const candidates = deadlines
    .filter((d) => d.programId === programId)
    .map((d) => ({ dl: d, ev: evaluateDeadline(d, now) }))
    .filter((x) => x.ev.isActive && x.dl.date)
    .sort((a, b) => a.dl.date.localeCompare(b.dl.date));
  return candidates[0] || null;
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

/** 指定年月の月間カレンダー用セル配列（日〜土）を返す */
export function buildMonthGrid(year, month1to12) {
  const firstDow = new Date(Date.UTC(year, month1to12 - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
  const pad2 = (n) => String(n).padStart(2, "0");
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, ymd: `${year}-${pad2(month1to12)}-${pad2(d)}` });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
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
    const nextDl = getNextActiveDeadline(p.programId, deadlines, now);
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

    const entry = { program: p, reasons, checks, nextDeadline: nextDl };

    if (p.status === "closed") {
      groups.E.push(entry);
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

/** 終了・過去予定を除外して公開期限のみを ICS 出力する */
export function buildIcsCalendar(deadlines, now = new Date()) {
  const esc = (s) => String(s || "").replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\r?\n/g, "\\n");
  const stamp = (now instanceof Date ? now : new Date(now)).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Yokatai Net Kumamoto//My Recovery Nav//JA",
    "CALSCALE:GREGORIAN",
  ];
  for (const d of deadlines) {
    const ev = evaluateDeadline(d, now);
    if (!ev.isActive || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) continue;
    const id = d.deadlineId || d.id;
    const dt = d.date.replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${esc(id)}@yokatainet.jp`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${dt}`,
      `SUMMARY:${esc(d.title)}`,
      `DESCRIPTION:${esc(`区分: ${d.deadlineType} / 公式ページで最新情報をご確認ください（自動更新されません）`)}`,
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
