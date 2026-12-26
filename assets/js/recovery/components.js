// わたしの生活再建ナビ：共通UI表示コンポーネント（エスケープ・バッジ・日付整形・制度カード）
import { getMunicipalityLabel } from "./eligibility.js?v=20261227-1";

export const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export function statusBadge(css, label) {
  return `<span class="ds-status" data-status="${esc(css)}">${esc(label)}</span>`;
}

export function formatDateWithWeekday(ymd) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return "日程未定";
  const [y, m, d] = ymd.split("-").map(Number);
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}年${m}月${d}日（${wd}）`;
}

export function renderProgramCard(vmItem, selectedMunicipality = "unknown") {
  const p = vmItem.program;
  const saved = vmItem.isSaved;
  const eff = vmItem.effectiveStatus;
  const muniLabel = vmItem.isRegionalReference
    ? `ほかの市町村の支援例（${p.municipalityIds.map(getMunicipalityLabel).join("・")}）`
    : p.isCommon
      ? (selectedMunicipality && selectedMunicipality !== "unknown"
          ? `共通制度（${getMunicipalityLabel(selectedMunicipality)}向け案内）`
          : "県内共通制度")
      : `${p.municipalityIds.map(getMunicipalityLabel).join("・")}限定`;

  const dl = vmItem.effectiveActionDeadline;
  const dlTime = vmItem.effectiveActionDeadlineTime;
  const dlText = dl
    ? `${dl.dl.deadlineType}：${formatDateWithWeekday(dl.dl.date)}${dlTime ? ` ${dlTime}` : ""}${dl.dl.round ? `（${dl.dl.round}）` : ""} — ${dl.ev.label}`
    : (vmItem.isReissueOnly
        ? "新規申請の期限は過ぎています（再発行は引き続き相談できます）"
        : p.supportType === "相談"
          ? "相談窓口（受付時間・相談方法をご確認ください）"
          : !eff.isOpenForNew
            ? vmItem.citizenStatusLabel
            : "期限を確認できていません（担当窓口へご確認ください）");

  const cautionHtml = p.caution && vmItem.cautionTier !== "none"
    ? `<div class="mr-notice"${vmItem.cautionTier === "critical" ? ' style="border-left-color:#a83c33;background:#fdf2f2;"' : ""}><strong>${vmItem.cautionTier === "critical" ? "行動前に必ず確認：" : "申請準備の確認："}</strong>${esc(p.caution)}</div>`
    : "";

  const canSaveToSheet = vmItem.isEligibleForSummary;

  return `
    <article class="mr-program-card${!eff.isOpenForNew && !eff.hasPostApplicationProcedures && !vmItem.isReissueOnly ? " is-closed" : ""}">
      <div class="mr-program-meta">
        ${statusBadge(eff.css, vmItem.citizenStatusLabel)}
        <span class="mr-type-badge">${esc(p.supportType)}</span>
        <span class="mr-type-badge" style="background:#f1f7f4;color:#183b35;">${esc(muniLabel)}</span>
      </div>
      <h3 style="margin:.25rem 0;">${esc(p.citizenName)}</h3>
      <p style="margin:.25rem 0;color:#4d625b;font-size:.9375rem;">正式名称：${esc(p.name)}</p>
      <p class="mr-reason"><strong>ご案内の理由：</strong>${esc(vmItem.reasons.join(" "))}</p>
      <p style="margin:.5rem 0;">${esc(p.summary)}</p>
      <dl class="mr-dl">
        <div><dt>支援内容・金額</dt><dd>${esc(p.amount)}</dd></div>
        <div><dt>次の期限・受付状況</dt><dd>${esc(dlText)}</dd></div>
        <div><dt>${esc(vmItem.actionHeading)}</dt><dd>${esc(vmItem.nextAction.text)}</dd></div>
        <div><dt>相談窓口</dt><dd>${esc(p.contactName)}${p.phone ? ` / <a href="tel:${p.phone.replace(/\D/g, "")}">${esc(p.phone)}</a>` : ""}</dd></div>
      </dl>
      ${cautionHtml}
      ${vmItem.checks.length ? `<div class="mr-notice"><strong>確認したいこと：</strong>${esc(vmItem.checks.join(" "))}</div>` : ""}
      <div class="mr-nav-row" style="margin-top:.75rem;">
        <a class="mr-btn" href="${esc(p.guideUrl)}">${esc(p.guideLabel)}</a>
        ${p.externalUrl ? `<a class="mr-btn is-secondary" href="${esc(p.externalUrl)}" target="_blank" rel="noopener">${esc(p.externalLabel)} ↗</a>` : ""}
        ${canSaveToSheet ? `<button type="button" class="mr-btn is-secondary" data-save-prog="${esc(p.programId)}">${saved ? "相談シートから外す" : "相談シートに追加"}</button>` : ""}
      </div>
      <p style="margin:.5rem 0 0;font-size:.875rem;color:#4d625b;">出典：${esc(p.sourceLabel)}（確認日：${esc(p.verifiedAt)}）</p>
    </article>`;
}
