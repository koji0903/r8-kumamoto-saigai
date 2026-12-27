// 「絵で分かる」図（ヒーローの絵・数値の図）のHTMLを組み立てる部品。
// 図の数字は必ず文字でも表示し、棒などの形は装飾（aria-hidden）として扱う。
export const VERSION = "20261227-1";
export const SPRITE = `assets/icons/pictograms.svg?v=${VERSION}`;

const esc = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const round = (value) => Math.round(value * 100) / 100;

export const picto = (id, className = "vg-picto") =>
  `<svg class="${className}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><use href="${SPRITE}#${id}"></use></svg>`;

const people = (count, more = false) =>
  `<span class="vg-people" aria-hidden="true">${picto("person").repeat(count)}${more ? "<i>＋</i>" : ""}</span>`;

export function heroFigure({ kind, items, layout }) {
  const caption = kind === "flow" ? "おおまかな流れ" : "このページで分かること";
  const tag = kind === "flow" ? "ol" : "ul";
  return `<figure class="vg-hero${layout === "inline" ? " vg-hero--inline" : ""}" data-kind="${kind}"><figcaption>${caption}</figcaption><${tag}>${items
    .map(([icon, label]) => `<li>${picto(icon)}<span>${esc(label)}</span></li>`)
    .join("")}</${tag}></figure>`;
}

const frame = ({ id, icon, title, lead, note, source }, body) => `<figure class="vg-fig" id="fig-${id}" aria-labelledby="fig-${id}-title">
<figcaption class="vg-fig__head">${picto(icon)}<span><b id="fig-${id}-title">${esc(title)}</b>${lead ? `<small>${esc(lead)}</small>` : ""}</span></figcaption>
${body}${note ? `\n<p class="vg-fig__note">${note}</p>` : ""}${source ? `\n<p class="vg-fig__source">${source}</p>` : ""}
</figure>`;

const rowLabel = (row) => `${row.people ? people(row.people, row.more) : row.icon ? picto(row.icon) : ""}<span>${esc(row.label)}</span>`;

const legend = (series) => `<ul class="vg-legend">${series.map((name, i) => `<li><i data-tone="${i + 1}" aria-hidden="true"></i>${esc(name)}</li>`).join("")}</ul>`;

// 横棒。rows[].value が長さ、rows[].text が表示。rest を渡すと、残りの部分の意味を凡例に出す。
export function bars(fig) {
  const max = fig.max ?? Math.max(...fig.rows.map((row) => row.value));
  const rows = fig.rows.map((row) => `<li><span class="vg-bars__label">${rowLabel(row)}</span><span class="vg-bars__track" aria-hidden="true"><i data-tone="${row.tone ?? 1}" style="--v:${round((row.value / max) * 100)}%"></i></span><b class="vg-bars__value">${esc(row.text)}</b></li>`);
  const key = fig.rest ? `<ul class="vg-legend"><li><i data-tone="1" aria-hidden="true"></i>${esc(fig.rest[0])}</li><li><i data-tone="rest" aria-hidden="true"></i>${esc(fig.rest[1])}</li></ul>\n` : "";
  return frame(fig, `${key}<ul class="vg-bars"${fig.rest ? ' data-track="rest"' : ""}>${rows.join("")}</ul>`);
}

// 積み上げ棒。rows[].parts は series と同じ順の数値。
export function stack(fig) {
  const total = (row) => row.parts.reduce((sum, value) => sum + value, 0);
  const max = fig.max ?? Math.max(...fig.rows.map(total));
  const rows = fig.rows.map((row) => {
    const parts = row.parts.map((value, i) => (value ? `<i data-tone="${i + 1}" style="--v:${round((value / max) * 100)}%">${value}</i>` : "")).join("");
    const spoken = row.parts.map((value, i) => (value ? `${fig.series[i]}${value}${fig.unit}` : "")).filter(Boolean).join("、");
    return `<li><span class="vg-bars__label">${rowLabel(row)}</span><span class="vg-sr">${esc(spoken)}</span><span class="vg-bars__track" aria-hidden="true">${parts}</span><b class="vg-bars__value">${esc(row.text ?? `${total(row)}${fig.unit}`)}</b></li>`;
  });
  return frame(fig, `${legend(fig.series)}\n<ul class="vg-bars" data-wide>${rows.join("")}</ul>`);
}

// 2時点の比較。rows[].pair は [前, 後]。
export function pairs(fig) {
  const rows = fig.rows.map((row) => {
    const max = fig.max ?? Math.max(...row.pair);
    return `<li><span class="vg-bars__label">${rowLabel(row)}</span>${row.pair
      .map((value, i) => `<span class="vg-pair"><span class="vg-sr">${esc(fig.series[i])}</span><span class="vg-bars__track" aria-hidden="true"><i data-tone="${i ? 1 : "past"}" style="--v:${round((value / max) * 100)}%"></i></span><b class="vg-bars__value">${value.toLocaleString("ja-JP")}${esc(row.unit ?? fig.unit)}</b></span>`)
      .join("")}</li>`;
  });
  return frame(fig, `<ul class="vg-legend"><li><i data-tone="past" aria-hidden="true"></i>${esc(fig.series[0])}</li><li><i data-tone="1" aria-hidden="true"></i>${esc(fig.series[1])}</li></ul>\n<ul class="vg-pairs">${rows.join("")}</ul>`);
}

// 推移。PCでは縦棒、スマホでは横棒として並ぶ。
export function trend(fig) {
  const max = Math.max(...fig.rows.map((row) => row.value));
  const rows = fig.rows.map((row) => `<li><time datetime="${row.date}">${esc(row.label)}</time><span class="vg-trend__bar" aria-hidden="true"><i style="--v:${round((row.value / max) * 100)}%"></i></span><b>${row.value.toLocaleString("ja-JP")}<small>${esc(fig.unit)}</small></b></li>`);
  return frame(fig, `<ol class="vg-trend">${rows.join("")}</ol>`);
}

const day = (iso) => Date.parse(`${iso}T00:00:00Z`) / 86400000;
const jp = (iso, base) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y === base ? "" : `${y}年`}${m}月${d}日`;
};

// 期間の帯。rows[].start / end（どちらかが無いときは、端が決まっていない帯として描く）。
export function period(fig) {
  const from = day(fig.from);
  const span = day(fig.to) - from;
  const pos = (iso) => round(((day(iso) - from) / span) * 100);
  const ticks = [];
  const cursor = new Date(`${fig.from}T00:00:00Z`);
  for (let index = 0; cursor.toISOString().slice(0, 10) < fig.to; index += 1) {
    const iso = cursor.toISOString().slice(0, 10);
    const month = cursor.getUTCMonth() + 1;
    if (index % (fig.every ?? 1) === 0) ticks.push(`<li style="--x:${pos(iso)}%">${index === 0 || month === 1 ? `<small>${cursor.getUTCFullYear()}年</small>` : ""}${month}月</li>`);
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  const rows = fig.rows.map((row) => {
    const start = row.start ? pos(row.start) : 0;
    const end = row.end ? pos(row.end) : 100;
    const text = row.text ?? `${row.start ? `${jp(row.start)}〜` : "〜"}${row.end ? jp(row.end, row.start ? Number(row.start.slice(0, 4)) : 0) : "終わりは未定"}`;
    return `<li><span class="vg-period__label">${rowLabel(row)}<b>${esc(text)}</b></span><span class="vg-period__lane" aria-hidden="true"><i data-tone="${row.tone ?? 1}"${row.start ? "" : ' data-open="start"'}${row.end ? "" : ' data-open="end"'} style="--x:${start}%;--v:${round(end - start)}%"></i></span></li>`;
  });
  return frame(fig, `<div class="vg-period" data-from="${fig.from}" data-to="${fig.to}"><ol class="vg-period__axis" aria-hidden="true">${ticks.join("")}</ol><ul>${rows.join("")}</ul></div>`);
}

// 絵の流れ図。
export function flow(fig) {
  return frame(fig, `<ol class="vg-flow">${fig.steps.map(([icon, label, sub]) => `<li>${picto(icon)}<b>${esc(label)}</b>${sub ? `<span>${esc(sub)}</span>` : ""}</li>`).join("")}</ol>`);
}

export const renderers = { bars, stack, pairs, trend, period, flow };
