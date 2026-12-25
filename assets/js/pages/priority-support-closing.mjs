/**
 * 5市町比較：受付の最終日（data-last-day）を過ぎた「受付中」の欄を、翌日（日本時間）から「受付終了」に切り替える。
 * 生成済みHTMLは日付で変えず、表示だけを切り替える（tools/build-priority-support.mjs の lastDay）。
 */
const tokyoDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

export function isPastLastDay(lastDay, now = new Date()) {
  return Boolean(lastDay) && tokyoDate.format(now) > lastDay;
}

export function closeExpiredCells(root, now = new Date()) {
  let closed = 0;
  for (const cell of root.querySelectorAll("[data-last-day]")) {
    if (!isPastLastDay(cell.dataset.lastDay, now)) continue;
    const badge = cell.querySelector(".status-badge");
    if (badge && badge.textContent !== "受付終了") {
      badge.className = "status-badge status-closed";
      badge.textContent = "受付終了";
    }
    cell.dataset.closedByDate = "true";
    closed += 1;
  }
  return closed;
}

if (typeof document !== "undefined") {
  const update = () => closeExpiredCells(document);
  update();
  window.addEventListener("pageshow", update);
}
