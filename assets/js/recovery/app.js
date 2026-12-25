import { createInitialState, loadSavedState, saveState, clearSavedState } from "./storage.js";
import {
  matchPrograms,
  buildIcsCalendar,
  matchesMunicipality,
  getMunicipalityLabel,
  evaluateDeadline,
  getNextActiveDeadline,
  buildMonthGrid,
  toJstYmd,
  rankPriorityActions,
  deadlineAppliesToMunicipality,
  formatDeadlineTime,
  getCautionTier,
} from "./eligibility.js";
import {
  CHECKLIST_STATUSES,
  getProgressKey,
  calculateProgress,
  isPostApplicationStatus,
  normalizeStatus,
} from "./progress.js";

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

const STATUS_LABELS = {
  open: ["open", "受付中"],
  closing: ["closing", "まもなく締切"],
  consult: ["consult", "事前相談が必要"],
  closed: ["closed", "受付終了"],
  upcoming: ["upcoming", "受付開始前"],
  checking: ["checking", "最新情報を確認中"],
  unknown: ["unknown", "受付状況不明"],
};

let data = { questions: [], programs: [], deadlines: [], checklist: { categories: [], statuses: [], items: [] } };
let state = createInitialState("self");
let pendingSavedState = null; // 共有端末向け：明示的に選ぶまで自動表示しない
let activeTab = "guide";
let lastSaveMsg = "";
let selectedIcsIds = new Set();
let calendarView = "list"; // "list" | "month"
let calendarFilter = "all"; // "all" | "active" | "closing" | "saved" | "event" | "closed"
let calendarScope = "selected"; // "selected" | "all"
let icsAlarmDays = 0;
let summaryPreview = false;
let calendarMonth = (() => {
  const ymd = toJstYmd(new Date());
  return { year: Number(ymd.slice(0, 4)), month: Number(ymd.slice(5, 7)) };
})();

function statusBadge(css, label) {
  return `<span class="ds-status" data-status="${esc(css)}">${esc(label)}</span>`;
}

function formatDateWithWeekday(ymd) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return "日程未定";
  const [y, m, d] = ymd.split("-").map(Number);
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${y}年${m}月${d}日（${wd}）`;
}

function persistIfAllowed() {
  if (state.mode === "supporter") {
    lastSaveMsg = "";
    renderPrivacyBar();
    return;
  }
  if (!state.persist) {
    lastSaveMsg = "";
    renderPrivacyBar();
    return;
  }
  const res = saveState(state);
  if (res.ok) lastSaveMsg = "保存しました";
  else if (res.reason === "quota") lastSaveMsg = "端末の保存容量が不足しているため保存できませんでした。";
  else lastSaveMsg = "この環境では端末への保存ができませんでした（今回だけ利用として動作中）。";
  renderPrivacyBar();
}

function renderPrivacyBar() {
  const el = $("#mrPrivacyBar");
  if (!el) return;
  const savedInfo = state.mode === "supporter"
    ? "支援員モード：この端末には保存しません（本人の保存データは保護されます）。"
    : state.mode === "family"
      ? state.persist
        ? `家族の支援モード：別枠でこの端末に保存中（サーバー送信なし）。${lastSaveMsg ? ` ${lastSaveMsg}` : ""}`
        : "家族の支援モード：今回だけ利用中（本人の保存データとは分離）。"
      : state.persist
        ? `この端末に回答・チェック状態を保存しています（サーバー送信なし）。${lastSaveMsg ? ` ${lastSaveMsg}` : ""}`
        : "今回だけ利用中：ページを閉じると消去されます（サーバー送信なし）。";

  const restoreBanner = pendingSavedState && state.mode !== "supporter" ? `
    <div class="mr-restore-banner" role="region" aria-label="前回保存した回答の確認">
      <div><strong>前回の続きが保存されています</strong>（更新：${esc(pendingSavedState.updatedAt ? new Date(pendingSavedState.updatedAt).toLocaleString("ja-JP") : "日時不明")}）。共有端末の場合はご注意ください。</div>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
        <button type="button" class="mr-btn" id="mrRestoreYes">前回の続きから始める</button>
        <button type="button" class="mr-btn is-secondary" id="mrRestoreNo">新しく始める（保存は残す）</button>
      </div>
    </div>` : "";

  el.innerHTML = `
    <div><strong>保存設定：</strong>${esc(savedInfo)}</div>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
      ${state.mode !== "supporter" ? `<button type="button" class="mr-btn is-secondary" id="mrTogglePersist">${state.persist ? "保存をやめる" : "この端末に保存する"}</button>` : ""}
      <button type="button" class="mr-btn is-danger" id="mrResetAll">${state.mode === "supporter" ? "相談を終了して消去" : "このモードの情報を消去"}</button>
    </div>${restoreBanner}`;

  $("#mrRestoreYes")?.addEventListener("click", () => {
    state = pendingSavedState;
    pendingSavedState = null;
    lastSaveMsg = "前回の続きを読み込みました。";
    renderAll();
  });

  $("#mrRestoreNo")?.addEventListener("click", () => {
    pendingSavedState = null;
    lastSaveMsg = "";
    renderPrivacyBar();
  });

  $("#mrTogglePersist")?.addEventListener("click", () => {
    if (!state.persist) {
      // 保存済みデータが残っている場合に新規状態から上書きするときは確認する
      const existing = loadSavedState(state.mode);
      if (existing && state.answers.municipality !== existing.answers.municipality) {
        const ok = window.confirm("この端末には以前保存した別の回答データがあります。現在の内容で上書きしてよろしいですか？");
        if (!ok) return;
      }
      state.persist = true;
      pendingSavedState = null;
      persistIfAllowed();
    } else {
      state.persist = false;
      clearSavedState(state.mode);
      lastSaveMsg = "端末保存を解除しました。";
      renderPrivacyBar();
    }
  });

  $("#mrResetAll")?.addEventListener("click", () => {
    if (state.mode !== "supporter") {
      const ok = window.confirm(`${state.mode === "family" ? "家族の支援" : "本人"}モードの回答・保存データを消去します。よろしいですか？`);
      if (!ok) return;
      clearSavedState(state.mode);
    }
    pendingSavedState = null; // メモリ上の復元候補も確実に消去
    state = createInitialState(state.mode);
    selectedIcsIds.clear();
    activeTab = "guide";
    renderAll();
  });
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll(".mr-tab").forEach((b) => {
    const on = b.dataset.tab === tab;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-selected", String(on));
  });
  document.querySelectorAll("[data-panel]").forEach((p) => {
    p.hidden = p.dataset.panel !== tab;
  });
  if (tab === "results") renderResults();
  if (tab === "calendar") renderCalendar();
  if (tab === "checklist") renderChecklist();
  if (tab === "summary") renderSummary();
}

function renderGuide(moveFocus = false) {
  const host = $("#mrGuideHost");
  if (!host) return;
  const total = data.questions.length;
  const q = data.questions[state.step - 1];
  if (!q) return;
  const pct = Math.round((state.step / total) * 100);
  const curVal = state.answers[q.id];

  const optionsHtml = q.options.map((opt) => {
    const checked = q.type === "multi"
      ? Array.isArray(curVal) && curVal.includes(opt.value)
      : curVal === opt.value;
    return `<label class="mr-option"><input type="${q.type === "multi" ? "checkbox" : "radio"}" name="q_${esc(q.id)}" value="${esc(opt.value)}"${checked ? " checked" : ""}><span>${esc(opt.label)}</span></label>`;
  }).join("");

  host.innerHTML = `
    <div class="mr-card">
      <p class="mr-kicker">質問 ${state.step} ／ ${total}</p>
      <div class="mr-progress-bar" aria-hidden="true"><div class="mr-progress-fill" style="width:${pct}%"></div></div>
      <h2 class="mr-question-title" id="mrQuestionHeading" tabindex="-1">${esc(q.title)}</h2>
      <p class="mr-help">${esc(q.help)}</p>
      <div class="mr-options" role="group" aria-label="${esc(q.title)}">${optionsHtml}</div>
      <div class="mr-nav-row">
        ${state.step > 1 ? `<button type="button" class="mr-btn is-secondary" id="mrPrev">一つ前に戻る</button>` : ""}
        <button type="button" class="mr-btn" id="mrNext">${state.step < total ? "次へ進む" : "結果を見る"}</button>
        <button type="button" class="mr-btn is-secondary" id="mrSkipToResults">現在の回答で結果を見る</button>
      </div>
    </div>`;

  if (moveFocus) $("#mrQuestionHeading")?.focus();

  host.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("change", () => {
      if (q.type === "single") {
        state.answers[q.id] = inp.value;
        // 自治体変更時に相談シートの他自治体選択が混ざらないよう整理
        if (q.id === "municipality") {
          state.savedProgramIds = state.savedProgramIds.filter((id) => {
            const p = data.programs.find((x) => x.programId === id);
            return p && matchesMunicipality(inp.value, p.municipalityIds);
          });
        }
      } else {
        const set = new Set(Array.isArray(state.answers[q.id]) ? state.answers[q.id] : []);
        if (inp.checked) set.add(inp.value);
        else set.delete(inp.value);
        state.answers[q.id] = [...set];
      }
      persistIfAllowed();
    });
  });

  $("#mrPrev")?.addEventListener("click", () => { state.step = Math.max(1, state.step - 1); renderGuide(true); });
  $("#mrNext")?.addEventListener("click", () => {
    if (state.step < total) { state.step++; renderGuide(true); }
    else switchTab("results");
  });
  $("#mrSkipToResults")?.addEventListener("click", () => switchTab("results"));
}

function buildProgressRows(allEntries, muni) {
  return allEntries.map((e) => {
    const p = e.program;
    const key = getProgressKey(muni, p.programId, p.checklistId || "item");
    const hasClosingSoon = Boolean(e.nextDeadline && e.nextDeadline.ev.remainingDays !== null && e.nextDeadline.ev.remainingDays <= 30);
    return {
      key,
      program: p,
      entry: e,
      hasClosingSoon,
      completeOnApplied: false,
    };
  });
}

function renderProgramCard(entry) {
  const p = entry.program;
  const saved = state.savedProgramIds.includes(p.programId);
  const eff = entry.effectiveStatus || { css: (STATUS_LABELS[p.status] || STATUS_LABELS.unknown)[0], label: (STATUS_LABELS[p.status] || STATUS_LABELS.unknown)[1], isOpenForNew: p.status !== "closed" };
  const muniLabel = p.isCommon
    ? (state.answers.municipality && state.answers.municipality !== "unknown"
        ? `共通制度（${getMunicipalityLabel(state.answers.municipality)}向け案内）`
        : "県内共通制度")
    : `${p.municipalityIds.map(getMunicipalityLabel).join("・")}限定`;

  const dlTime = entry.nextDeadline ? formatDeadlineTime(entry.nextDeadline.dl) : "";
  const dlText = entry.nextDeadline
    ? `${entry.nextDeadline.dl.deadlineType}：${formatDateWithWeekday(entry.nextDeadline.dl.date)}${dlTime ? ` ${dlTime}` : ""}${entry.nextDeadline.dl.round ? `（${entry.nextDeadline.dl.round}）` : ""} — ${entry.nextDeadline.ev.label}`
    : (p.supportType === "相談"
        ? "相談窓口（受付時間・相談方法をご確認ください）"
        : !eff.isOpenForNew
          ? eff.label
          : "この地域の申請期限は現在確認中です。自治体の公式情報をご確認ください。");

  const cautionTier = getCautionTier(p);
  const cautionHtml = p.caution && cautionTier !== "none"
    ? `<div class="mr-notice"${cautionTier === "critical" ? ' style="border-left-color:#a83c33;background:#fdf2f2;"' : ""}><strong>${cautionTier === "critical" ? "行動前に必ず確認：" : "申請準備の確認："}</strong>${esc(p.caution)}</div>`
    : "";

  return `
    <article class="mr-program-card${!eff.isOpenForNew && !eff.hasPostApplicationProcedures ? " is-closed" : ""}">
      <div class="mr-program-meta">
        ${statusBadge(eff.css, eff.label)}
        <span class="mr-type-badge">${esc(p.supportType)}</span>
        <span class="mr-type-badge" style="background:#f1f7f4;color:#183b35;">${esc(muniLabel)}</span>
      </div>
      <h3 style="margin:.25rem 0;">${esc(p.citizenName)}</h3>
      <p style="margin:.25rem 0;color:#4d625b;font-size:.9375rem;">正式名称：${esc(p.name)}</p>
      <p class="mr-reason"><strong>ご案内の理由：</strong>${esc(entry.reasons.join(" "))}</p>
      <p style="margin:.5rem 0;">${esc(p.summary)}</p>
      <dl class="mr-dl">
        <div><dt>支援内容・金額</dt><dd>${esc(p.amount)}</dd></div>
        <div><dt>次の期限・受付状況</dt><dd>${esc(dlText)}</dd></div>
        <div><dt>最初にすること</dt><dd>${esc(p.firstStep)}</dd></div>
        <div><dt>相談窓口</dt><dd>${esc(p.contactName)}${p.phone ? ` / <a href="tel:${p.phone.replace(/\D/g, "")}">${esc(p.phone)}</a>` : ""}</dd></div>
      </dl>
      ${cautionHtml}
      ${entry.checks.length ? `<div class="mr-notice"><strong>確認したいこと：</strong>${esc(entry.checks.join(" "))}</div>` : ""}
      <div class="mr-nav-row" style="margin-top:.75rem;">
        <a class="mr-btn" href="${esc(p.guideUrl)}">${esc(p.guideLabel)}</a>
        ${p.externalUrl ? `<a class="mr-btn is-secondary" href="${esc(p.externalUrl)}" target="_blank" rel="noopener">${esc(p.externalLabel)} ↗</a>` : ""}
        <button type="button" class="mr-btn is-secondary" data-save-prog="${esc(p.programId)}">${saved ? "相談シートから外す" : "相談シートに追加"}</button>
      </div>
      <p style="margin:.5rem 0 0;font-size:.875rem;color:#4d625b;">出典：${esc(p.sourceLabel)}（確認日：${esc(p.verifiedAt)}）</p>
    </article>`;
}

const MUNI_GUIDE_LINKS = {
  uto: ["uto-support.html", "宇土市の総合支援ガイドを見る"],
  uki: ["uki-support.html", "宇城市の総合支援ガイドを見る"],
  hikawa: ["hikawa-support.html", "氷川町の総合支援ガイドを見る"],
  yatsushiro: ["yatsushiro-support.html", "八代市の総合支援ガイドを見る"],
  kumamoto: ["kumamoto-support.html", "熊本市の総合支援ガイドを見る"],
};

function renderResults() {
  const host = $("#mrResultsHost");
  if (!host) return;
  const now = new Date();
  const muni = state.answers.municipality || "unknown";
  const { groups, totalUnique, contradictions } = matchPrograms(state.answers, data.programs, data.deadlines, now);
  const first3 = rankPriorityActions(groups, state.answers, state.savedProgramIds, state.checklistStatus);
  const allEntries = Object.values(groups).flat();
  const progressSummary = calculateProgress(buildProgressRows(allEntries, muni), state.checklistStatus, state.checklistNextDates, now);
  const chkWaiting = progressSummary.consultingCount + progressSummary.preparingCount + progressSummary.appliedCount + progressSummary.waitingCount + progressSummary.actionNeededCount;
  const chkDone = progressSummary.completedCount;
  const chkRemain = progressSummary.unconfirmedCount;
  const closingSoonCount = progressSummary.closingSoonCount;
  const nextConfirmDate = progressSummary.nextConfirmDate;
  const [muniGuideHref, muniGuideLabel] = MUNI_GUIDE_LINKS[muni] || ["municipalities.html", "県内21市町村の総合ガイドを見る"];
  const isUnselectedMuni = !muni || muni === "unknown";

  const sections = [
    ["A", "早めに確認してほしい制度"],
    ["B", "利用できる可能性がある制度"],
    ["C", "追加条件の確認が必要な制度・地域別参考"],
    ["D", "関連する相談・生活支援"],
    ["F", "期限経過・最新情報を確認中の制度"],
    ["E", "現在受付終了となっている制度（参考）"],
  ];

  host.innerHTML = `
    <section class="mr-card" aria-label="わたしの生活再建ホーム">
      <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center;">
        <div>
          <p class="mr-kicker" style="margin-bottom:.25rem;">わたしの生活再建</p>
          <h2 style="margin:0;">${esc(getMunicipalityLabel(muni))}の整理状況</h2>
        </div>
        <button type="button" class="mr-btn is-secondary" id="mrHomeEdit">回答内容を変更する</button>
      </div>
      <div class="mr-stats" style="margin-top:1rem;">
        <div class="mr-stat"><strong>${closingSoonCount}</strong><span>期限が近い手続き</span></div>
        <div class="mr-stat"><strong>${totalUnique}</strong><span>関連する制度</span></div>
        <div class="mr-stat"><strong>${chkWaiting}</strong><span>相談中・申請中</span></div>
        <div class="mr-stat"><strong>${chkDone}</strong><span>手続き完了</span></div>
      </div>
      <p class="mr-help" style="margin-bottom:0;">確認済み：<strong>${progressSummary.reviewedCount}件</strong> ／ これから確認：<strong>${chkRemain}件</strong> ／ 次回の確認日：<strong>${esc(nextConfirmDate ? formatDateWithWeekday(nextConfirmDate) : "未設定")}</strong>${closingSoonCount === 0 ? "（現在、登録された情報の中に期限が迫っている手続きはありません）" : ""}</p>
    </section>
    ${isUnselectedMuni ? `<div class="mr-notice"><strong>まず被災した地域を選択してください：</strong>地域が未選択のため、特定自治体の限定制度は優先行動から除外し「地域別参考」に表示しています。<button type="button" class="mr-btn is-secondary" id="mrSelectMuniBtn" style="margin-left:.5rem;">地域を選ぶ</button></div>` : ""}
    <div class="mr-notice">このナビでは、確認済みの主な支援制度をご案内しています。ほかにも利用できる制度がある場合があります。最終的な対象可否・支給決定は各制度の担当機関が行います。<br><a href="${esc(muniGuideHref)}"><strong>${esc(muniGuideLabel)} →</strong></a></div>
    ${contradictions.length ? `<div class="mr-notice"><strong>回答内容の確認：</strong>${esc(contradictions.join(" "))}</div>` : ""}
    ${first3.length ? `
      <section class="mr-card mr-first3" aria-label="まず最初に確認すること">
        <h2 style="margin-top:0;">まず、この${first3.length}つを確認しましょう</h2>
        <div style="display:grid;gap:.875rem;">
          ${first3.map((e, i) => {
            const p = e.program;
            const isSaved = state.savedProgramIds.includes(p.programId);
            const act = e.nextAction || { text: p.firstStep, buttonLabel: "必要書類・詳細を見る" };
            return `
              <div style="padding:.875rem;background:#fff;border:1px solid #b9d0ca;border-radius:.625rem;">
                <div><strong>${i + 1}. ${esc(p.citizenName)}</strong> <span class="mr-type-badge" style="margin-left:.25rem;">${esc(e.priorityReason)}</span></div>
                <p style="margin:.35rem 0 .5rem;">${esc(act.text)}</p>
                <div class="mr-nav-row" style="margin-top:.25rem;gap:.4rem;">
                  ${p.phone ? `<a class="mr-btn" href="tel:${p.phone.replace(/\D/g, "")}">電話で相談する</a>` : ""}
                  <a class="mr-btn is-secondary" href="${esc(p.guideUrl)}">${esc(act.buttonLabel)}</a>
                  <button type="button" class="mr-btn is-secondary" data-go-tab="calendar">期限をカレンダーで確認</button>
                  <button type="button" class="mr-btn is-secondary" data-go-tab="checklist">申請状況を更新する</button>
                  <button type="button" class="mr-btn is-secondary" data-save-prog="${esc(p.programId)}">${isSaved ? "シートから外す" : "相談用シートに追加"}</button>
                </div>
              </div>`;
          }).join("")}
        </div>
      </section>` : ""}
    ${sections.map(([k, title]) => groups[k].length ? `<section style="margin-bottom:2rem;"><h2>${esc(title)}（${groups[k].length}件）</h2>${groups[k].map(renderProgramCard).join("")}</section>` : "").join("")}
    <div class="mr-nav-row">
      <button type="button" class="mr-btn is-secondary" id="mrBackToGuide">回答を修正する</button>
      <button type="button" class="mr-btn" id="mrGoChecklist">チェックリストを見る</button>
      <button type="button" class="mr-btn is-secondary" id="mrGoSummary">相談用シートを作る</button>
    </div>`;

  host.querySelectorAll("[data-save-prog]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.saveProg;
      const set = new Set(state.savedProgramIds);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      state.savedProgramIds = [...set];
      persistIfAllowed();
      renderResults();
    });
  });
  host.querySelectorAll("[data-go-tab]").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.goTab));
  });
  $("#mrSelectMuniBtn")?.addEventListener("click", () => { state.step = 1; switchTab("guide"); renderGuide(true); });
  $("#mrHomeEdit")?.addEventListener("click", () => { state.step = 1; switchTab("guide"); renderGuide(true); });
  $("#mrBackToGuide")?.addEventListener("click", () => { state.step = 1; switchTab("guide"); renderGuide(true); });
  $("#mrGoChecklist")?.addEventListener("click", () => switchTab("checklist"));
  $("#mrGoSummary")?.addEventListener("click", () => switchTab("summary"));
}

function renderCalendar() {
  const host = $("#mrCalendarHost");
  if (!host) return;
  const muni = state.answers.municipality || "unknown";
  const now = new Date();
  const todayYmd = toJstYmd(now);
  const savedSet = new Set(state.savedProgramIds);

  const scoped = data.deadlines
    .filter((d) => calendarScope === "all" || deadlineAppliesToMunicipality(d, muni))
    .map((d) => ({ dl: d, ev: evaluateDeadline(d, now) }));

  const filtered = scoped
    .filter(({ dl, ev }) => {
      if (calendarFilter === "active") return ev.isActive;
      if (calendarFilter === "closing") return ev.isActive && ev.remainingDays !== null && ev.remainingDays <= 30;
      if (calendarFilter === "saved") return savedSet.has(dl.programId);
      if (calendarFilter === "event") return /相談|説明|募集|ボランティア/.test(`${dl.deadlineType}${dl.title}`);
      if (calendarFilter === "closed") return !ev.isActive && ev.css === "closed";
      return true;
    })
    .sort((a, b) => {
      if (a.ev.isActive !== b.ev.isActive) return a.ev.isActive ? -1 : 1;
      return (a.dl.date || "9999-12-31").localeCompare(b.dl.date || "9999-12-31");
    });

  const filters = [
    ["all", "すべて"],
    ["active", "募集中・受付中"],
    ["closing", "締切間近（30日以内）"],
    ["saved", "保存した制度"],
    ["event", "相談会・募集"],
    ["closed", "終了・経過"],
  ];

  const listHtml = filtered.length === 0
    ? `<div class="mr-notice">条件に一致する期限情報はありません。絞り込みや地域表示を変更するか、自治体の公式情報をご確認ください。</div>`
    : filtered.map(({ dl, ev }) => `
        <article class="mr-check-item">
          <div class="mr-program-meta">
            ${ev.isActive ? `<label style="display:inline-flex;align-items:center;gap:.35rem;cursor:pointer;"><input type="checkbox" data-ics="${esc(dl.deadlineId)}"${selectedIcsIds.has(dl.deadlineId) ? " checked" : ""}><span>ICSに含める</span></label>` : ""}
            <strong>${esc(formatDateWithWeekday(dl.date))}${dl.endAt ? ` ${esc(dl.endAt.slice(11, 16))}まで` : ""}</strong>
            <span class="mr-type-badge">${esc(dl.deadlineType)}</span>
            ${statusBadge(ev.css, ev.label)}
          </div>
          <div><strong>${esc(dl.title)}</strong></div>
          <div><a href="${esc(dl.url)}"${dl.url.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>詳細・公式ページを見る →</a></div>
        </article>`).join("");

  const cells = buildMonthGrid(calendarMonth.year, calendarMonth.month);
  const byDate = new Map();
  for (const x of filtered) {
    if (!x.dl.date) continue;
    if (!byDate.has(x.dl.date)) byDate.set(x.dl.date, []);
    byDate.get(x.dl.date).push(x);
  }
  const monthHtml = `
    <div class="mr-month-header">
      <button type="button" class="mr-chip" id="mrPrevMonth">← 前月</button>
      <strong>${calendarMonth.year}年 ${calendarMonth.month}月</strong>
      <button type="button" class="mr-chip" id="mrNextMonth">翌月 →</button>
    </div>
    <div class="mr-month-grid" role="grid" aria-label="${calendarMonth.year}年${calendarMonth.month}月の期限カレンダー">
      ${WEEKDAYS.map((w) => `<div class="mr-month-dow" role="columnheader">${w}</div>`).join("")}
      ${cells.map((cell) => {
        if (!cell) return `<div class="mr-month-cell is-empty" aria-hidden="true"></div>`;
        const evs = byDate.get(cell.ymd) || [];
        return `
          <div class="mr-month-cell${cell.ymd === todayYmd ? " is-today" : ""}" role="gridcell">
            <span class="mr-month-day">${cell.day}</span>
            ${evs.map(({ dl, ev }) => `<div class="mr-month-event${!ev.isActive ? " is-closed" : ev.css === "closing" ? " is-closing" : ""}" title="${esc(dl.title)}">${esc(dl.title.slice(0, 14))}${dl.title.length > 14 ? "…" : ""}</div>`).join("")}
          </div>`;
      }).join("")}
    </div>`;

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">申請期限・募集期間カレンダー（日本時間）</h2>
      <p class="mr-help">表示地域：<strong>${esc(calendarScope === "all" ? "すべての地域" : getMunicipalityLabel(muni))}</strong> ／ 該当：<strong>${filtered.length}件</strong> ／ 終了・過去予定はICSに自動登録されません。</p>
      <div class="mr-cal-toolbar" role="group" aria-label="表示形式と地域切替">
        <button type="button" class="mr-chip${calendarView === "list" ? " is-active" : ""}" data-cal-view="list">一覧表示</button>
        <button type="button" class="mr-chip${calendarView === "month" ? " is-active" : ""}" data-cal-view="month">月間カレンダー</button>
        <button type="button" class="mr-chip${calendarScope === "selected" ? " is-active" : ""}" data-cal-scope="selected">回答中の地域</button>
        <button type="button" class="mr-chip${calendarScope === "all" ? " is-active" : ""}" data-cal-scope="all">すべての地域</button>
        <label style="display:inline-flex;align-items:center;gap:.35rem;font-size:.9rem;">通知
          <select id="mrIcsAlarm" style="min-height:2.75rem;padding:.25rem .5rem;border:1px solid #b9d0ca;border-radius:.5rem;">
            <option value="0"${icsAlarmDays === 0 ? " selected" : ""}>なし</option>
            <option value="7"${icsAlarmDays === 7 ? " selected" : ""}>7日前</option>
            <option value="3"${icsAlarmDays === 3 ? " selected" : ""}>3日前</option>
            <option value="1"${icsAlarmDays === 1 ? " selected" : ""}>前日</option>
          </select>
        </label>
        <button type="button" class="mr-btn" id="mrDownloadIcs">選択した公式期限をICS保存</button>
        <button type="button" class="mr-btn is-secondary" id="mrDownloadIcsAll">表示中の公式期限をまとめて保存</button>
      </div>
      <p class="mr-help" style="margin-top:-.25rem;font-size:.875rem;">※カレンダーアプリによって通知（アラーム）の扱いが異なる場合があります。登録後に期限が変更されても自動更新されません。</p>
      ${(() => {
        const myDates = Object.entries(state.checklistNextDates || {}).filter(([, v]) => Boolean(v));
        if (!myDates.length) return "";
        return `<div class="mr-notice" style="background:#edf6f3;border-left-color:#13756a;"><strong>ご自身で設定した確認日（${myDates.length}件・公式期限とは別管理）：</strong>${myDates.map(([k, v]) => {
          const [, pid] = k.split("::");
          const prog = data.programs.find((x) => x.programId === pid);
          return `${esc(formatDateWithWeekday(v))}：${esc(prog?.citizenName || pid)}`;
        }).join(" ／ ")}</div>`;
      })()}
      <div class="mr-cal-toolbar" role="group" aria-label="期限の絞り込み">
        ${filters.map(([k, label]) => `<button type="button" class="mr-chip${calendarFilter === k ? " is-active" : ""}" data-cal-filter="${k}">${label}</button>`).join("")}
      </div>
      ${calendarView === "month" ? monthHtml : listHtml}
    </div>`;

  host.querySelectorAll("[data-cal-view]").forEach((b) => {
    b.addEventListener("click", () => { calendarView = b.dataset.calView; renderCalendar(); });
  });
  host.querySelectorAll("[data-cal-scope]").forEach((b) => {
    b.addEventListener("click", () => { calendarScope = b.dataset.calScope; renderCalendar(); });
  });
  host.querySelectorAll("[data-cal-filter]").forEach((b) => {
    b.addEventListener("click", () => { calendarFilter = b.dataset.calFilter; renderCalendar(); });
  });
  $("#mrPrevMonth")?.addEventListener("click", () => {
    if (calendarMonth.month === 1) calendarMonth = { year: calendarMonth.year - 1, month: 12 };
    else calendarMonth = { year: calendarMonth.year, month: calendarMonth.month - 1 };
    renderCalendar();
  });
  $("#mrNextMonth")?.addEventListener("click", () => {
    if (calendarMonth.month === 12) calendarMonth = { year: calendarMonth.year + 1, month: 1 };
    else calendarMonth = { year: calendarMonth.year, month: calendarMonth.month + 1 };
    renderCalendar();
  });
  host.querySelectorAll("[data-ics]").forEach((cb) => {
    cb.addEventListener("change", () => {
      if (cb.checked) selectedIcsIds.add(cb.dataset.ics);
      else selectedIcsIds.delete(cb.dataset.ics);
    });
  });

  $("#mrIcsAlarm")?.addEventListener("change", (e) => {
    icsAlarmDays = Number(e.target.value) || 0;
  });

  const saveIcs = (list) => {
    const ics = buildIcsCalendar(list, now, {
      alarmDays: icsAlarmDays > 0 ? icsAlarmDays : null,
      municipalityId: calendarScope === "all" ? null : muni,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "yokatai-recovery-deadlines.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  $("#mrDownloadIcs")?.addEventListener("click", () => {
    const activeItems = filtered.filter((x) => x.ev.isActive).map((x) => x.dl);
    const chosen = activeItems.filter((d) => selectedIcsIds.has(d.deadlineId));
    if (chosen.length === 0) {
      window.alert("ICSに保存する公式期限のチェックボックスを選んでください。表示中の全件を保存する場合は「表示中の公式期限をまとめて保存」を押してください。");
      return;
    }
    saveIcs(chosen);
  });

  $("#mrDownloadIcsAll")?.addEventListener("click", () => {
    const activeItems = filtered.filter((x) => x.ev.isActive).map((x) => x.dl);
    if (activeItems.length === 0) {
      window.alert("保存できる受付中の公式期限がありません。");
      return;
    }
    saveIcs(activeItems);
  });
}

function renderChecklist() {
  const host = $("#mrChecklistHost");
  if (!host) return;
  const now = new Date();
  const muni = state.answers.municipality || "unknown";
  const { groups } = matchPrograms(state.answers, data.programs, data.deadlines, now);
  const allCandidates = Object.values(groups).flat();
  const rows = buildProgressRows(allCandidates, muni);
  const summary = calculateProgress(rows, state.checklistStatus, state.checklistNextDates, now);
  const legacyEntries = Object.entries(state.legacyChecklistRecords || {});
  const legacyHtml = legacyEntries.length > 0 ? `
    <div class="mr-notice">
      <strong>以前の形式の進捗記録が ${legacyEntries.length}件 あります</strong>（誤った自動コピーを防ぐため別枠で保持しています）。引き継ぎたい制度を選んで移行できます。
      <div style="display:grid;gap:.5rem;margin-top:.5rem;">
        ${legacyEntries.map(([oldKey, rec]) => `
          <div style="display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;">
            <span>旧記録 <code>${esc(oldKey)}</code>：${esc(normalizeStatus(rec.status || "未確認"))}${rec.nextDate ? `（確認日 ${esc(rec.nextDate)}）` : ""}</span>
            <select data-legacy-target="${esc(oldKey)}" style="min-height:2.5rem;">
              <option value="">移行先の制度を選択</option>
              ${rows.map((r) => `<option value="${esc(r.key)}">${esc(r.program.citizenName)}</option>`).join("")}
            </select>
            <button type="button" class="mr-btn is-secondary" data-legacy-apply="${esc(oldKey)}">この制度へ引き継ぐ</button>
          </div>`).join("")}
      </div>
    </div>` : "";

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">手続き別チェックリスト：${esc(getMunicipalityLabel(muni))}（確認対象：${summary.targetCount}件）</h2>
      <p class="mr-help">手続きの確認状況です（生活再建の達成度ではありません）。完了：<strong>${summary.completedCount}件</strong> ／ 確認済み：<strong>${summary.reviewedCount}件</strong> ／ 相談・準備中：<strong>${summary.consultingCount + summary.preparingCount}件</strong> ／ 申請済み・結果待ち：<strong>${summary.appliedCount + summary.waitingCount + summary.actionNeededCount}件</strong> ／ 未確認：<strong>${summary.unconfirmedCount}件</strong>（各制度ごとに独立管理・メモは保存されません）</p>
      ${legacyHtml}
      ${rows.map(({ key, program: p, entry: e }) => {
        const cur = state.checklistStatus[key] || "未確認";
        const nextDate = (state.checklistNextDates && state.checklistNextDates[key]) || "";
        const note = (state.checklistNotes && state.checklistNotes[key]) || "";
        const dlTime = e.nextDeadline ? formatDeadlineTime(e.nextDeadline.dl) : "";
        const dlSummary = e.nextDeadline
          ? `次の期限：${formatDateWithWeekday(e.nextDeadline.dl.date)}${dlTime ? ` ${dlTime}` : ""}（${e.nextDeadline.dl.deadlineType}）`
          : (e.effectiveStatus?.extraNote || "");
        return `
          <div class="mr-check-item">
            <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center;">
              <div>
                <strong>${esc(p.citizenName)}</strong>
                <div style="font-size:.9rem;color:#4d625b;">窓口：${esc(p.contactName)}${p.phone ? ` / <a href="tel:${p.phone.replace(/\D/g, "")}">${esc(p.phone)}</a>` : ""}</div>
                ${p.documents?.length ? `<div style="font-size:.875rem;color:#4d625b;">主な書類：${esc(p.documents.join("・"))}</div>` : ""}
                ${dlSummary ? `<div style="font-size:.875rem;color:#123f38;font-weight:700;">${esc(dlSummary)}</div>` : ""}
              </div>
              <label>状態 <select data-chk="${esc(key)}">${CHECKLIST_STATUSES.map((s) => `<option value="${esc(s)}"${s === cur ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
            </div>
            <div class="mr-check-meta">
              <label>次の確認日 <input type="date" data-chk-date="${esc(key)}" value="${esc(nextDate)}"></label>
            </div>
            <input type="text" class="mr-check-note" data-chk-note="${esc(key)}" value="${esc(note)}" placeholder="任意メモ（保存されません・例：担当者の名前や必要書類の控え）">
          </div>`;
      }).join("")}
    </div>`;

  host.querySelectorAll("[data-legacy-apply]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const oldKey = btn.dataset.legacyApply;
      const sel = host.querySelector(`[data-legacy-target="${oldKey}"]`);
      const targetKey = sel ? sel.value : "";
      if (!targetKey) { window.alert("移行先の制度を選択してください。"); return; }
      const rec = state.legacyChecklistRecords[oldKey];
      if (rec?.status) state.checklistStatus[targetKey] = normalizeStatus(rec.status);
      if (rec?.nextDate) state.checklistNextDates[targetKey] = rec.nextDate;
      delete state.legacyChecklistRecords[oldKey];
      persistIfAllowed();
      renderChecklist();
    });
  });

  host.querySelectorAll("[data-chk]").forEach((sel) => {
    sel.addEventListener("change", () => {
      state.checklistStatus[sel.dataset.chk] = sel.value;
      persistIfAllowed();
      renderChecklist();
    });
  });
  host.querySelectorAll("[data-chk-date]").forEach((inp) => {
    inp.addEventListener("change", () => {
      if (!state.checklistNextDates) state.checklistNextDates = {};
      state.checklistNextDates[inp.dataset.chkDate] = inp.value;
      persistIfAllowed();
    });
  });
  host.querySelectorAll("[data-chk-note]").forEach((inp) => {
    inp.addEventListener("input", () => {
      if (!state.checklistNotes) state.checklistNotes = {};
      state.checklistNotes[inp.dataset.chkNote] = inp.value;
    });
  });
}

function renderSummary() {
  const host = $("#mrSummaryHost");
  if (!host) return;
  const muni = state.answers.municipality || "unknown";
  const now = new Date();
  const { groups } = matchPrograms(state.answers, data.programs, data.deadlines, now);
  const allEntries = Object.values(groups).flat();
  // 新規申請期限経過後でも、申請済みまたは申請後手続き（不足書類提出等）がある制度は選択候補に残す
  const allCandidates = allEntries.filter((e) => {
    const k = getProgressKey(muni, e.program.programId, e.program.checklistId || "item");
    const st = state.checklistStatus[k] || "未確認";
    return e.effectiveStatus.isOpenForNew || e.effectiveStatus.hasPostApplicationProcedures || isPostApplicationStatus(st);
  });
  const candidateMap = new Map(allCandidates.map((e) => [e.program.programId, e]));
  const pickedEntries = state.savedProgramIds
    .map((id) => candidateMap.get(id))
    .filter(Boolean);

  const rows = buildProgressRows(allEntries, muni);
  const waitingRows = rows.filter((r) => {
    const st = state.checklistStatus[r.key] || "未確認";
    return st === "申請済み" || st === "追加書類提出待ち" || st === "結果待ち" || st === "相談中" || st === "書類準備中";
  });
  const docCandidates = [...new Set(pickedEntries.flatMap((e) => e.program.documents || []))];

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">相談用シート（A4印刷対応・個人情報入力不要）</h2>
      <p class="mr-notice">このシートは窓口や支援員と相談内容を整理するためのメモです。行政の正式な申請書や受給資格の証明書ではありません。氏名・住所・生年月日の記入は不要です。</p>
      <div class="mr-nav-row mr-no-print" style="margin-top:0;margin-bottom:1rem;">
        <button type="button" class="mr-btn" id="mrPrint">A4で印刷／PDF保存</button>
        <button type="button" class="mr-btn is-secondary" id="mrTogglePreview">${summaryPreview ? "編集画面に戻る" : "印刷前プレビュー"}</button>
      </div>
      ${summaryPreview ? "" : `
      <div class="mr-no-print" style="margin-bottom:1rem;padding:1rem;border:1px solid #b9d0ca;border-radius:.625rem;background:#f8faf8;">
        <strong>シートに載せる制度を選ぶ（${pickedEntries.length}件選択中）</strong>
        <p class="mr-help" style="margin:.25rem 0 .5rem;">相談窓口・追加確認・申請後手続き（不足書類提出等）が必要な制度も含めて選べます。</p>
        <div style="display:grid;gap:.35rem;max-height:14rem;overflow:auto;">
          ${allCandidates.map((e) => `<label style="display:flex;align-items:center;gap:.45rem;cursor:pointer;"><input type="checkbox" data-sum-pick="${esc(e.program.programId)}"${state.savedProgramIds.includes(e.program.programId) ? " checked" : ""}><span>${esc(e.program.citizenName)}（${esc(e.program.supportType)}）</span></label>`).join("")}
        </div>
      </div>`}
      <p><strong>相談したい地域：</strong>${esc(getMunicipalityLabel(muni))}</p>
      <h3>確認したい制度（${pickedEntries.length}件）</h3>
      <ul>${pickedEntries.map((e) => {
        const p = e.program;
        const t = e.nextDeadline ? formatDeadlineTime(e.nextDeadline.dl) : "";
        const dlText = e.nextDeadline
          ? ` ／ ${e.nextDeadline.dl.deadlineType}：${formatDateWithWeekday(e.nextDeadline.dl.date)}${t ? ` ${t}` : ""}`
          : (e.effectiveStatus?.extraNote ? ` ／ ${e.effectiveStatus.extraNote}` : " ／ 期限：この地域の公式情報をご確認ください");
        return `<li><strong>${esc(p.citizenName)}</strong>（${esc(p.supportType)}）— ${esc(p.contactName)}${p.phone ? ` ${esc(p.phone)}` : ""}${esc(dlText)}</li>`;
      }).join("") || "<li>まだ選択されていません。編集画面のチェックボックスまたは「わたしの支援制度」から選んでください。</li>"}</ul>
      ${waitingRows.length ? `
        <h3>相談中・準備中・申請済み・追加対応・結果待ち（${waitingRows.length}件）</h3>
        <ul>${waitingRows.map((r) => `<li><strong>${esc(r.program.citizenName)}</strong>（${esc(state.checklistStatus[r.key] || "")}）</li>`).join("")}</ul>` : ""}
      ${docCandidates.length ? `
        <h3>準備・確認しておきたい書類の候補</h3>
        <ul>${docCandidates.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>` : ""}
      <h3>窓口で聞きたいこと・手書きメモ欄</h3>
      ${summaryPreview ? "" : `<textarea class="mr-sheet-notes mr-no-print" id="mrMemo" placeholder="例：工事の前に必要な写真はありますか？（このメモは端末に保存されません）">${esc(state.memo)}</textarea>`}
      <div class="mr-print-memo" id="mrPrintMemo"${summaryPreview ? ' style="display:block;white-space:pre-wrap;min-height:120px;padding:.75rem;border:1px solid #333;"' : ""}>${esc(state.memo) || "（手書きメモ欄）"}</div>
      <p style="font-size:.875rem;color:#4d625b;">作成日：${new Date().toLocaleDateString("ja-JP")} ／ 参照：よか隊ネット熊本（https://www.yokatainet.jp/my-recovery.html）</p>
    </div>`;

  $("#mrTogglePreview")?.addEventListener("click", () => {
    summaryPreview = !summaryPreview;
    renderSummary();
  });

  host.querySelectorAll("[data-sum-pick]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const set = new Set(state.savedProgramIds);
      if (cb.checked) set.add(cb.dataset.sumPick);
      else set.delete(cb.dataset.sumPick);
      state.savedProgramIds = [...set];
      persistIfAllowed();
      renderSummary();
    });
  });
  $("#mrPrint")?.addEventListener("click", () => window.print());
  $("#mrMemo")?.addEventListener("input", (e) => {
    state.memo = e.target.value;
    const pm = $("#mrPrintMemo");
    if (pm) pm.textContent = state.memo || "（手書きメモ欄）";
  });
}

function renderAll() {
  document.querySelectorAll(".mr-mode-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.mode === state.mode);
  });
  renderPrivacyBar();
  renderGuide(false);
  switchTab(activeTab);
}

async function init() {
  try {
    const [qRes, pRes, dRes, cRes] = await Promise.all([
      fetch("config/recovery-questions.json"),
      fetch("public-data/recovery/programs.json"),
      fetch("public-data/recovery/deadlines.json"),
      fetch("public-data/recovery/checklist.json"),
    ]);
    data = {
      questions: (await qRes.json()).questions,
      programs: (await pRes.json()).programs,
      deadlines: (await dRes.json()).deadlines,
      checklist: await cRes.json(),
    };
  } catch {
    $("#mrGuideHost").innerHTML = `<div class="mr-notice">データの読み込みに失敗しました。<a href="affected.html">困りごと別の支援案内</a>または<a href="municipalities.html">県内21市町村の公式情報</a>をご利用ください。</div>`;
    return;
  }

  // 共有端末対策：前回の保存データがあっても自動表示せず、利用者に選ばせる
  pendingSavedState = loadSavedState("self");

  document.querySelectorAll(".mr-mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const nextMode = b.dataset.mode;
      if (nextMode === "supporter") {
        // 本人・家族の保存データには絶対に触れない（メモリ内のみで新規セッション開始）
        pendingSavedState = null;
        state = createInitialState("supporter");
      } else {
        state = createInitialState(nextMode);
        pendingSavedState = loadSavedState(nextMode);
      }
      lastSaveMsg = "";
      selectedIcsIds.clear();
      renderAll();
    });
  });

  document.querySelectorAll(".mr-tab").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  // 日付・締切時刻をまたいだ場合に復帰時に再判定する
  const refreshIfVisible = () => {
    if (document.visibilityState === "hidden") return;
    if (activeTab === "results") renderResults();
    else if (activeTab === "calendar") renderCalendar();
    else if (activeTab === "checklist") renderChecklist();
    else if (activeTab === "summary") renderSummary();
  };
  document.addEventListener("visibilitychange", refreshIfVisible);
  window.addEventListener("focus", refreshIfVisible);

  renderAll();
}

init();
