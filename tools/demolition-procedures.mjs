export const names = {
  reservation: '公費解体の申請相談の事前予約',
  public: '公費解体の申請', contract: '自費解体の契約', refund: '自費解体の費用償還申請',
  damage: 'り災証明（2次調査）', loss: '被災証明（公費解体用）',
  publicDocs: '公費解体の不足書類提出', refundDocs: '費用償還の不足書類提出'
};

export function procedures(m) {
  return Object.entries(m.procedures).map(([key, p]) => ({
    key, name:m.name, id:m.id, label:p.label || names[key],
    contactOnly: Boolean(m.contactOnly && (!p.url || p.url === m.officialUrl)),
    url:m.officialUrl, checked:m.checked, inheritedDate:!p.checked,
    desk:m.desk, method:[m.statusLabel,m.statusSub].filter(Boolean).join('・'),
    phones:m.phones, phoneNote:m.phoneNote, ...p
  }));
}

export function displayDate(date) {
  const day = new Date(date + 'T00:00:00Z');
  if (day.toISOString().slice(0,10) !== date) throw new Error('日付を確認してください ' + date);
  return new Intl.DateTimeFormat('ja-JP', {timeZone:'Asia/Tokyo',dateStyle:'long'}).format(day)
    + '（' + '日月火水木金土'[day.getUTCDay()] + '）';
}

export function renderProcedures(data, esc) {
  const towns = data.municipalities.map(m => ({...m, items:procedures(m)}));
  const contact = p => p.phones.map(n => `<a href="tel:${esc(n.tel)}">${esc(n.display)}</a>`).join(' / ')
    + ' ' + esc(p.phoneNote || '');
  function line(p) {
    const checked = p.checked ? p.checked.replaceAll('-', '/') : '確認日不明';
    const scope = p.inheritedDate ? '（市町村の案内ページを開いた日）' : '';
    const source = p.contactOnly
      ? `<small>旧記事の確認日：${checked} · 期限は<a href="${esc(p.url)}">役場の窓口 ↗</a>に再確認してください。</small>`
      : `<small>公式案内を確認：${checked}${scope} · <a href="${esc(p.url)}">公式案内 ↗</a></small>`;
    let value = p.abolished ? '契約期限を撤廃' : '公式窓口へ確認';
    if (p.relativeRule) {
      value = `<b>${displayDate(p.deadline)}と${esc(p.relativeRule)}のいずれか遅い日まで</b>`;
    } else if (p.deadline) {
      if (p.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)) throw Error('締切時刻を確認してください');
      value = `<span data-due="${esc(p.deadline)}" data-time="${esc(p.time || '')}"><b>${displayDate(p.deadline)}${p.time ? ' '+p.time : ''}まで</b> <em class="due-status"></em></span>`;
    }
    // 受付が終わった手続きは、JavaScriptが動かなくても分かるように状態を文字で出す
    if (p.closed) value = `<span class="ds-status" data-status="closed">${esc(p.closed)}</span> ${value}`;
    const exception = p.exception ? `<strong class="due-exception">例外受付</strong>${esc(p.exception).replaceAll('\n','<br>')}` : '';
    const note = p.note ? `<small>${esc(p.note)}</small>` : '';
    const start = p.start ? `<small>受付開始 ${displayDate(p.start)}</small>` : '';
    return `<div class="due-info">${esc(p.label)}<br>${value}${source}${start}${note}${exception}</div>`;
  }
  const where = p => `<div class="due-desk">${esc(p.desk).replaceAll('&lt;br&gt;', '<br>')} · ${esc(p.method)}<br>${contact(p)}</div>`;
  const others = m => m.items.slice(1).filter(p => p.key !== 'reservation').map(p => line(p) +
    (p.desk !== m.desk || p.method !== m.items[0].method || p.phones !== m.phones ? where(p) : '')).join('');
  const application = m => m.items.filter(p => ['reservation','public'].includes(p.key))
    .reverse().map(line).join('');
  const upcoming = towns.flatMap(m => m.items).filter(p => p.deadline && !p.relativeRule)
    .sort((a,b) => a.deadline.localeCompare(b.deadline))
    .map(p => `<article class="due-entry" hidden><h3>${esc(p.name)}</h3>${line(p)}${where(p)}</article>`).join('\n');
  const warnings = new Map(towns.filter(m => m.paymentWarning).map(m => {
    const phone = m.phones[0];
    return [m.id, `<aside style="background:#fff4e6;border-left:5px solid #b42318;padding:12px;margin:10px 0;color:#64200e;line-height:1.7;white-space:normal">
      <strong style="color:#a21b12">公費解体を装った振込要求に注意</strong><br>
      ${esc(m.paymentWarning)}${esc(m.name)}の公費解体専用窓口
      <a style="color:#84200d;font-weight:bold;text-decoration:underline;white-space:nowrap" href="tel:${esc(phone.tel)}">${esc(phone.display)}</a> に確認してください。<br>
      <a style="color:#084967;text-decoration:underline" href="${esc(m.officialUrl)}">${esc(m.name)}公式の注意喚起 ↗</a></aside>`];
  }));
  const alerts = data.alerts.map(id => {
    const m = towns.find(t => t.id === id);
    return `<details><summary>${esc(m.name)}の受付・期限</summary>${application(m)}${where(m.items[0])}${others(m)}${m.notice ? esc(m.notice) : ''}</details>`;
  }).join('\n');
  const cards = towns.filter(m => m.guide).map(m => `<article class="muni-guide-card">
    <h3>${esc(m.name)}</h3>${warnings.get(m.id) || ""}${application(m)}${where(m.items[0])}
    <details><summary>自費解体・その他の期限</summary>${others(m)}</details>
    <a class="muni-btn" href="${esc(m.guide)}">${esc(m.name)} 解体ガイドを見る →</a></article>`).join('\n');
  const rows = towns.map(m => {
    const p = m.items[0];
    return `<tr${m.guide ? ` data-deadline-ref="demolition-public:${m.id} demolition-self:${m.id}"` : ""}><td><b>${esc(m.name)}</b></td><td>${esc(m.damageCriteria)}</td><td>${warnings.get(m.id) || ""}${application(m)}</td>
      <td>${esc(p.method)}</td><td>${esc(p.desk).replaceAll('&lt;br&gt;', '<br>')}</td><td>${contact(p)}</td>
      <td>${others(m)}</td><td><a class="doc-link" href="${esc(m.guide || p.url)}">${esc(m.name)}${m.guide ? 'ガイド' : '公式 ↗'}</a></td></tr>`;
  }).join('\n');
  return {upcoming, alerts, cards, rows, warnings};
}
