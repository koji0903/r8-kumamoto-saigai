const tokyoDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Tokyo'});
export function deadlineState(date, time, now = new Date()) {
  if (!date) return 'unknown';
  const today = tokyoDate.format(now);
  if (today < date) return 'upcoming';
  if (today > date || (time && now >= new Date(date + 'T' + time + ':00+09:00'))) return 'past';
  return 'today';
}

export function refreshDeadlines(root, now = new Date()) {
  const dates = new Set();
  for (const item of root.querySelectorAll('[data-due]')) {
    const {due, time} = item.dataset;
    const state = deadlineState(due, time, now);
    const status = item.querySelector('.due-status');
    let message = '';
    if (state === 'past') message = '通常期限を経過';
    if (state === 'today') message = time ? '本日締切' : '本日締切・受付時間は公式案内へ';
    if (status.textContent !== message) status.textContent = message;
    const entry = item.closest('.due-entry');
    if (entry) {
      if (state === 'upcoming' || state === 'today') dates.add(due);
      entry.hidden = !dates.has(due) || dates.size > 3;
    }
  }
  root.querySelector('#due-empty').hidden = dates.size > 0;
  root.querySelector('#due-now').hidden = false;
}

if (typeof document !== 'undefined') {
  const update = () => refreshDeadlines(document);
  update();
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
  // 公式の時刻は分単位。次の分の境界で日付も再判定する。
  function schedule() {
    setTimeout(() => {
      update();
      schedule();
    }, 60000 - Date.now() % 60000);
  }
  schedule();
}
