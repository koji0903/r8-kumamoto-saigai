// わたしの生活再建ナビ：説明可能な候補抽出エンジン
// ・根拠のないスコアリングや生成AI推測は使用しない
// ・不明・未回答を理由に自動で対象外としない
// ・「必ず受給できます」「対象外です」などの断定表現は一切使わない

const UNKNOWN_VALUES = new Set(["", "unknown", "unassessed", "applying", "prefer_not"]);

export function matchPrograms(answers, programs) {
  const muni = answers.municipality || "unknown";
  const damage = answers.damage || "unknown";
  const ownership = answers.ownership || "unknown";
  const needs = Array.isArray(answers.needs) ? answers.needs : [];
  const household = Array.isArray(answers.household) ? answers.household : [];

  const groups = {
    A: [], // 早めに確認してほしい制度
    B: [], // 利用できる可能性がある制度
    C: [], // 追加条件の確認が必要な制度
    D: [], // 関連する相談・生活支援
    E: [], // 現在受付終了となっている制度
    F: [], // 最新情報を確認中の制度
  };

  for (const p of programs) {
    // 自治体一致（不明・その他は絞り込みすぎない）
    const muniUnknown = muni === "" || muni === "unknown";
    const muniMatch = muniUnknown || p.municipalityIds.includes(muni);
    if (!muniMatch) continue;

    const reasons = [];
    const checks = [];

    // 困りごと・世帯一致
    const matchedNeeds = needs.filter((n) => p.needs.includes(n));
    const matchedHousehold = household.filter((h) => p.household.includes(h));
    const isAllUnknown = (needs.length === 0 || needs.includes("unknown")) && damage === "unknown";

    if (matchedNeeds.length > 0) {
      reasons.push("選ばれた困りごとに関連する制度です。");
    } else if (matchedHousehold.length > 0) {
      reasons.push("世帯状況に関連する制度です。");
    } else if (p.programId === "common-risai-certificate" || p.programId === "common-general-consultation") {
      reasons.push("まず確認しておきたい基本的な手続き・相談窓口です。");
    } else if (isAllUnknown && (p.programId === "common-seikatsu-saiken")) {
      reasons.push("まだ状況が分からない場合でも、確認しておきたい主要制度です。");
    } else {
      continue;
    }

    // 被害区分・所有状況の確認
    if (UNKNOWN_VALUES.has(damage)) {
      checks.push("り災証明書の被害判定が確認できたら、対象条件を照合してください。");
    } else if (!p.damageGrades.includes(damage)) {
      checks.push("被害判定の区分が一般的な案内と異なる場合があります。例外条件がないか担当窓口へご確認ください。");
    }

    if (!UNKNOWN_VALUES.has(ownership) && !p.ownership.includes(ownership)) {
      checks.push("住まいの所有状況について追加の確認が必要です。");
    }

    if (p.status === "consult") {
      checks.push("契約・工事・支払いの前に、担当窓口への事前相談が必要です。");
    }

    const entry = { program: p, reasons, checks };

    if (p.status === "closed") {
      groups.E.push(entry);
    } else if (p.status === "checking") {
      groups.F.push(entry);
    } else if (p.supportType === "相談") {
      groups.D.push(entry);
    } else if (checks.length > 0 && !UNKNOWN_VALUES.has(damage) && !p.damageGrades.includes(damage)) {
      groups.C.push(entry);
    } else if (p.priority === "urgent" || p.status === "closing") {
      groups.A.push(entry);
    } else if (checks.length > 0) {
      groups.C.push(entry);
    } else {
      groups.B.push(entry);
    }
  }

  // 重複のない総件数
  const uniqueIds = new Set(
    Object.values(groups).flat().map((e) => e.program.programId)
  );
  return { groups, totalUnique: uniqueIds.size };
}

export function buildIcsCalendar(deadlines, now = new Date()) {
  const esc = (s) => String(s || "").replace(/[\\,;]/g, (m) => `\\${m}`).replace(/\r?\n/g, "\\n");
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Yokatai Net Kumamoto//My Recovery Nav//JA",
    "CALSCALE:GREGORIAN",
  ];
  for (const d of deadlines) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) continue;
    const dt = d.date.replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${esc(d.id)}@yokatainet.jp`,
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
