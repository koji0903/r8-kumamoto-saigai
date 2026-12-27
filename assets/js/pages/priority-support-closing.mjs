/**
 * 5市町比較：受付の最終日（data-last-day）の当日は「本日○月○日まで」、翌日（日本時間）からは「受付終了」に切り替える。
 * 生成済みHTMLは日付で変えず、表示だけを切り替える（tools/build-priority-support.mjs の lastDay）。
 */
const tokyoDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

export function isPastLastDay(lastDay, now = new Date()) {
  return Boolean(lastDay) && tokyoDate.format(now) > lastDay;
}

export function isLastDay(lastDay, now = new Date()) {
  return Boolean(lastDay) && tokyoDate.format(now) === lastDay;
}

export function closeExpiredCells(root, now = new Date()) {
  let closed = 0;
  for (const cell of root.querySelectorAll("[data-last-day]")) {
    const badge = cell.querySelector(".status-badge");
    if (badge && isLastDay(cell.dataset.lastDay, now)) {
      const [, month, day] = cell.dataset.lastDay.split("-").map(Number);
      badge.className = "status-badge status-pending";
      // 新しい申込は終わり、完了報告だけを受け付けている欄（report）は、そのことが分かるようにする
      badge.textContent = badge.textContent.includes("完了報告") ? "完了報告は本日まで" : `本日${month}月${day}日まで`;
    }
    if (!isPastLastDay(cell.dataset.lastDay, now)) continue;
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
  document.addEventListener("visibilitychange", update);
}
