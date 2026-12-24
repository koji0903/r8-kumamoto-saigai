// わたしの生活再建ナビ：日本時間（JST）基準の期限・時刻・月間カレンダー・地域適用判定モジュール
// ブラウザ・Node.js のどちらでも単体利用可能（DOM非依存）

export const APPLICATION_DEADLINE_TYPES = new Set([
  "申請期限",
  "郵送必着",
  "消印有効",
  "募集期間",
  "事前相談期限",
]);

export const DOCS_OR_COMPLETION_TYPES = new Set([
  "不足書類提出期限",
  "工事完了期限",
  "実績報告期限",
]);

export const ONGOING_SERVICE_TYPES = new Set(["随時受付"]);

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

/** 締切時刻（JST）があれば "16:00まで" のように抽出 */
export function formatDeadlineTime(dl) {
  if (!dl || !dl.endAt || typeof dl.endAt !== "string") return "";
  const m = dl.endAt.match(/T(\d{2}:\d{2})/);
  return m ? `${m[1]}まで` : "";
}

/** ISO時刻（+09:00等）を ICS UTC形式（YYYYMMDDTHHMMSSZ）へ変換 */
export function toIcsUtc(isoStr) {
  const ms = Date.parse(isoStr);
  if (Number.isNaN(ms)) return "";
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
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

/** 期限データが対象自治体に適用可能か厳格に判定する（自治体未選択時に限定期限を絶対に流用しない） */
export function deadlineAppliesToMunicipality(dl, selectedMuni) {
  if (dl.scope === "common") return true;
  if (!selectedMuni || selectedMuni === "unknown") return false;
  return dl.municipalityId === selectedMuni;
}

/** 複数回募集のある制度から、現在有効な次の締切を返す（自治体・新規申請区分を厳格に絞る） */
export function getNextActiveDeadline(programId, deadlines = [], now = new Date(), options = {}) {
  const { municipalityId = null, procedureId = null, applicationOnly = true } = options;
  const candidates = deadlines
    .filter((d) => d.programId === programId)
    .filter((d) => municipalityId === null ? true : deadlineAppliesToMunicipality(d, municipalityId))
    .filter((d) => procedureId ? d.procedureId === procedureId : true)
    .filter((d) => applicationOnly ? APPLICATION_DEADLINE_TYPES.has(d.deadlineType) : true)
    .map((d) => ({ dl: d, ev: evaluateDeadline(d, now) }))
    .filter((x) => x.ev.isActive && x.dl.date)
    .sort((a, b) => a.dl.date.localeCompare(b.dl.date));
  return candidates[0] || null;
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
