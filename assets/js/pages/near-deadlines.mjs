// 「期限が近い手続き」：日本時間の今日を基準に、過ぎた期限を隠し、近い順に最大5件だけ見せる。
// JavaScriptが動かないときは、HTMLにある期限がすべて表示される。
import { deadlineState } from "./demolition-deadlines.mjs?v=20261227-1";

export const NEAR_LIMIT = 5;

export function pickNearDeadlines(items, now = new Date(), limit = NEAR_LIMIT) {
  return items.filter(item => ["today", "upcoming"].includes(deadlineState(item.due, item.time, now))).slice(0, limit);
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
