// 「期限が近い手続き」：日本時間の今日を基準に、過ぎた期限を隠し、近い順に5件見せる。
// きょう・あすが締切のものは、5件を超えてもすべて見せる（締切直前のものが件数の都合で隠れないように）。
// JavaScriptが動かないときは、HTMLにある期限がすべて表示される。
import { deadlineState } from "./demolition-deadlines.mjs?v=20261227-1";

export const NEAR_LIMIT = 5;
const tokyoDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

export function pickNearDeadlines(items, now = new Date(), limit = NEAR_LIMIT) {
  const tomorrow = tokyoDate.format(new Date(now.getTime() + 24 * 3600_000));
  return items.filter(item => ["today", "upcoming"].includes(deadlineState(item.due, item.time, now)))
    .filter((item, index) => index < limit || item.due <= tomorrow);
}

export function refreshNearDeadlines(root, now = new Date()) {
  for (const section of root.querySelectorAll(".near-deadlines")) {
    const items = [...section.querySelectorAll("[data-near-due]")].map(element => ({ element, due: element.dataset.nearDue, time: element.dataset.nearTime }));
    const shown = new Set(pickNearDeadlines(items, now));
    for (const item of items) item.element.hidden = !shown.has(item);
    section.querySelector(".near-deadlines-empty").hidden = shown.size > 0;
  }
}

if (typeof document !== "undefined" && document.querySelector(".near-deadlines")) {
  const update = () => refreshNearDeadlines(document);
  update();
  window.addEventListener("pageshow", update);
  document.addEventListener("visibilitychange", update);
}
