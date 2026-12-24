// 日本時間（JST）基準で支援制度・イベントの期限と受付状態を判定する共通ロジック。
// 期限経過だけで「受付終了」と断定せず、公式発表による終了・延長有無を考慮する。

/**
 * Date または YYYY-MM-DD を JST の日付キー（UTC 0時基準の日数計算用）へ変換する。
 */
export function toJstDateString(input) {
  if (typeof input === "string" && /^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
  const date = input instanceof Date ? input : new Date(input);
  const parts = new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function diffDays(fromYmd, toYmd) {
  const toMs = (ymd) => {
    const [y, m, d] = ymd.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((toMs(toYmd) - toMs(fromYmd)) / 86_400_000);
}

/**
 * @param {object} item
 * @param {string} [item.startDate]
 * @param {string} [item.applicationDeadline]
 * @param {string} [item.officialStatus] - "open" | "closed" | "ongoing" | "checking" | "unknown"
 * @param {string|Date} [now]
 * @returns {string} 表示状態ラベル
 */
export function evaluateDeadlineStatus(item = {}, now = new Date()) {
  const today = toJstDateString(now);

  if (item.officialStatus === "closed") return "受付終了";
  if (item.officialStatus === "checking") return "受付状況確認中";
  if (item.officialStatus === "ongoing" && !item.applicationDeadline) return "随時受付";

  if (item.startDate && diffDays(today, toJstDateString(item.startDate)) > 0) {
    return "受付開始前";
  }

  if (item.applicationDeadline) {
    const remaining = diffDays(today, toJstDateString(item.applicationDeadline));
    if (remaining < 0) return "期限経過・延長有無確認中";
    if (remaining === 0) return "本日締切";
    if (remaining <= 7) return "締切まで7日以内";
    if (remaining <= 30) return "締切まで30日以内";
    return "受付中";
  }

  if (item.officialStatus === "open") return "受付中";
  if (item.officialStatus === "ongoing") return "随時受付";
  return "受付状況確認中";
}
