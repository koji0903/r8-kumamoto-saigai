import { createInitialState, loadSavedState, saveState, clearSavedState } from "./storage.js";
import { matchPrograms, buildIcsCalendar } from "./eligibility.js";

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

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
let state = createInitialState();
let activeTab = "guide";

function statusBadge(status) {
  const [css, label] = STATUS_LABELS[status] || STATUS_LABELS.unknown;
  return `<span class="ds-status" data-status="${css}">${esc(label)}</span>`;
}

function persistIfAllowed() {
  saveState(state);
  renderPrivacyBar();
}

function renderPrivacyBar() {
  const el = $("#mrPrivacyBar");
  if (!el) return;
  const savedInfo = state.mode === "supporter"
    ? "支援員モード：この端末には保存しません（終了時にすべて消去されます）。"
    : state.persist
      ? "この端末に回答・チェック状態を保存しています（サーバーには送信しません）。"
      : "今回だけ利用中：ページを閉じると消去されます（サーバーには送信しません）。";
  el.innerHTML = `
    <div><strong>保存設定：</strong>${esc(savedInfo)}</div>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
      ${state.mode !== "supporter" ? `<button type="button" class="mr-btn is-secondary" id="mrTogglePersist">${state.persist ? "保存をやめる" : "この端末に保存する"}</button>` : ""}
      <button type="button" class="mr-btn is-danger" id="mrResetAll">${state.mode === "supporter" ? "相談を終了して消去" : "すべて消去"}</button>
    </div>`;
  $("#mrTogglePersist")?.addEventListener("click", () => {
    state.persist = !state.persist;
    if (state.persist) saveState(state);
    else clearSavedState();
    renderPrivacyBar();
  });
  $("#mrResetAll")?.addEventListener("click", () => {
    clearSavedState();
    state = createInitialState();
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

function renderGuide() {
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
      <h2 class="mr-question-title">${esc(q.title)}</h2>
      <p class="mr-help">${esc(q.help)}</p>
      <div class="mr-options" role="group" aria-label="${esc(q.title)}">${optionsHtml}</div>
      <div class="mr-nav-row">
        ${state.step > 1 ? `<button type="button" class="mr-btn is-secondary" id="mrPrev">一つ前に戻る</button>` : ""}
        <button type="button" class="mr-btn" id="mrNext">${state.step < total ? "次へ進む" : "結果を見る"}</button>
        <button type="button" class="mr-btn is-secondary" id="mrSkipToResults">現在の回答で結果を見る</button>
      </div>
    </div>`;

  host.querySelectorAll("input").forEach((inp) => {
    inp.addEventListener("change", () => {
      if (q.type === "single") {
        state.answers[q.id] = inp.value;
      } else {
        const set = new Set(Array.isArray(state.answers[q.id]) ? state.answers[q.id] : []);
        if (inp.checked) set.add(inp.value);
        else set.delete(inp.value);
        state.answers[q.id] = [...set];
      }
      persistIfAllowed();
    });
  });

  $("#mrPrev")?.addEventListener("click", () => { state.step = Math.max(1, state.step - 1); renderGuide(); });
  $("#mrNext")?.addEventListener("click", () => {
    if (state.step < total) { state.step++; renderGuide(); }
    else switchTab("results");
  });
  $("#mrSkipToResults")?.addEventListener("click", () => switchTab("results"));
}

function renderProgramCard(entry) {
  const p = entry.program;
  const saved = state.savedProgramIds.includes(p.programId);
  return `
    <article class="mr-program-card${p.status === "closed" ? " is-closed" : ""}">
      <div class="mr-program-meta">
        ${statusBadge(p.status)}
        <span class="mr-type-badge">${esc(p.supportType)}</span>
      </div>
      <h3 style="margin:.25rem 0;">${esc(p.citizenName)}</h3>
      <p style="margin:.25rem 0;color:#4d625b;font-size:.9375rem;">正式名称：${esc(p.name)}</p>
      <p class="mr-reason"><strong>ご案内の理由：</strong>${esc(entry.reasons.join(" "))}</p>
      <p style="margin:.5rem 0;">${esc(p.summary)}</p>
      <dl class="mr-dl">
        <div><dt>支援内容・金額</dt><dd>${esc(p.amount)}</dd></div>
        <div><dt>期限・受付</dt><dd>${esc(p.deadline)}</dd></div>
        <div><dt>最初にすること</dt><dd>${esc(p.firstStep)}</dd></div>
        <div><dt>相談窓口</dt><dd>${esc(p.contactName)}${p.phone ? ` / <a href="tel:${p.phone.replace(/\D/g, "")}">${esc(p.phone)}</a>` : ""}</dd></div>
      </dl>
      ${entry.checks.length ? `<div class="mr-notice"><strong>確認したいこと：</strong>${esc(entry.checks.join(" "))}</div>` : ""}
      <div class="mr-nav-row" style="margin-top:.75rem;">
        <a class="mr-btn" href="${esc(p.officialUrl)}"${p.officialUrl.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>詳しい情報・公式ページ</a>
        <button type="button" class="mr-btn is-secondary" data-save-prog="${esc(p.programId)}">${saved ? "相談シートから外す" : "相談シートに追加"}</button>
      </div>
      <p style="margin:.5rem 0 0;font-size:.8125rem;color:#4d625b;">出典：${esc(p.sourceLabel)}（確認日：${esc(p.verifiedAt)}）</p>
    </article>`;
}

function renderResults() {
  const host = $("#mrResultsHost");
  if (!host) return;
  const { groups, totalUnique } = matchPrograms(state.answers, data.programs);
  const sections = [
    ["A", "早めに確認してほしい制度"],
    ["B", "利用できる可能性がある制度"],
    ["C", "追加条件の確認が必要な制度"],
    ["D", "関連する相談・生活支援"],
    ["F", "最新情報を確認中の制度"],
    ["E", "現在受付終了となっている制度（参考）"],
  ];

  const html = `
    <div class="mr-notice">最終的な対象可否・支給決定は各制度の担当機関が行います。ここでは回答内容をもとに、確認していただきたい制度候補を整理しています。</div>
    <div class="mr-stats">
      <div class="mr-stat"><strong>${groups.A.length}</strong><span>早めに確認</span></div>
      <div class="mr-stat"><strong>${groups.B.length}</strong><span>関連候補</span></div>
      <div class="mr-stat"><strong>${groups.C.length}</strong><span>追加確認が必要</span></div>
      <div class="mr-stat"><strong>${totalUnique}</strong><span>重複なし合計</span></div>
    </div>
    ${sections.map(([k, title]) => groups[k].length ? `<section style="margin-bottom:2rem;"><h2>${esc(title)}（${groups[k].length}件）</h2>${groups[k].map(renderProgramCard).join("")}</section>` : "").join("")}
    <div class="mr-nav-row">
      <button type="button" class="mr-btn is-secondary" id="mrBackToGuide">回答を修正する</button>
      <button type="button" class="mr-btn" id="mrGoChecklist">チェックリストを見る</button>
      <button type="button" class="mr-btn is-secondary" id="mrGoSummary">相談用シートを作る</button>
    </div>`;
  host.innerHTML = html;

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
  $("#mrBackToGuide")?.addEventListener("click", () => { state.step = 1; switchTab("guide"); renderGuide(); });
  $("#mrGoChecklist")?.addEventListener("click", () => switchTab("checklist"));
  $("#mrGoSummary")?.addEventListener("click", () => switchTab("summary"));
}

function renderCalendar() {
  const host = $("#mrCalendarHost");
  if (!host) return;
  const muni = state.answers.municipality;
  const items = [...data.deadlines]
    .filter((d) => !muni || muni === "unknown" || muni === "other" || d.municipalityId === muni)
    .sort((a, b) => a.date.localeCompare(b.date));

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">申請期限・募集期間カレンダー（日本時間）</h2>
      <p class="mr-help">カレンダー登録（ICS）には公開制度の期限のみを含み、回答内容・個人情報は含めません。登録後に自治体側で期限が変更された場合、端末の予定は自動更新されません。</p>
      <div class="mr-nav-row" style="margin-top:0;margin-bottom:1rem;">
        <button type="button" class="mr-btn" id="mrDownloadIcs">カレンダー用ファイル（ICS）を保存</button>
      </div>
      ${items.map((d) => `
        <article class="mr-check-item">
          <div class="mr-program-meta">
            <strong>${esc(d.date)}</strong>
            <span class="mr-type-badge">${esc(d.deadlineType)}</span>
            ${d.officialStatus === "closed" ? statusBadge("closed") : statusBadge("open")}
          </div>
          <div><strong>${esc(d.title)}</strong></div>
          <div><a href="${esc(d.url)}"${d.url.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>詳細・公式ページを見る →</a></div>
        </article>`).join("")}
    </div>`;

  $("#mrDownloadIcs")?.addEventListener("click", () => {
    const ics = buildIcsCalendar(items.filter((d) => d.officialStatus !== "closed"));
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "yokatai-recovery-deadlines.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
}

function renderChecklist() {
  const host = $("#mrChecklistHost");
  if (!host) return;
  const statuses = data.checklist.statuses;
  const active = data.checklist.items;
  let done = 0;
  let denom = 0;
  for (const item of active) {
    const st = state.checklistStatus[item.id] || "未確認";
    if (st === "今回は必要ない") continue;
    denom++;
    if (st === "手続き完了" || st === "申請済み") done++;
  }

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">生活再建チェックリスト（整理状況：${done} ／ ${denom} 件）</h2>
      <p class="mr-help">これは手続きの整理状況を表すものです。「今回は必要ない」とした項目は件数に含めません。</p>
      ${active.map((item) => {
        const cur = state.checklistStatus[item.id] || "未確認";
        return `
          <div class="mr-check-item">
            <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center;">
              <div><strong>[${esc(item.category)}] ${esc(item.title)}</strong><div style="font-size:.9rem;color:#4d625b;">${esc(item.why)} / 窓口：${esc(item.where)}</div></div>
              <label>状態 <select data-chk="${esc(item.id)}">${statuses.map((s) => `<option value="${esc(s)}"${s === cur ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
            </div>
          </div>`;
      }).join("")}
    </div>`;

  host.querySelectorAll("[data-chk]").forEach((sel) => {
    sel.addEventListener("change", () => {
      state.checklistStatus[sel.dataset.chk] = sel.value;
      persistIfAllowed();
      renderChecklist();
    });
  });
}

function renderSummary() {
  const host = $("#mrSummaryHost");
  if (!host) return;
  const { groups } = matchPrograms(state.answers, data.programs);
  const picked = state.savedProgramIds.length
    ? data.programs.filter((p) => state.savedProgramIds.includes(p.programId))
    : [...groups.A, ...groups.B].slice(0, 6).map((e) => e.program);

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">相談用シート（A4印刷対応・個人情報入力不要）</h2>
      <p class="mr-notice">このシートは窓口や支援員と相談内容を整理するためのメモです。行政の正式な申請書や受給資格の証明書ではありません。氏名・住所・生年月日の記入は不要です。</p>
      <div class="mr-nav-row mr-no-print" style="margin-top:0;margin-bottom:1rem;">
        <button type="button" class="mr-btn" id="mrPrint">A4で印刷／PDF保存</button>
      </div>
      <h3>確認したい制度（${picked.length}件）</h3>
      <ul>${picked.map((p) => `<li><strong>${esc(p.citizenName)}</strong>（${esc(p.supportType)}）— ${esc(p.deadline)} / ${esc(p.contactName)}${p.phone ? ` ${esc(p.phone)}` : ""}</li>`).join("") || "<li>まだ選択されていません。「わたしの支援制度」から追加できます。</li>"}</ul>
      <h3>窓口で聞きたいこと・手書きメモ欄</h3>
      <textarea class="mr-sheet-notes" id="mrMemo" placeholder="例：工事の前に必要な写真はありますか？（このメモは端末に保存されません）">${esc(state.memo)}</textarea>
      <p style="font-size:.875rem;color:#4d625b;">作成日：${new Date().toLocaleDateString("ja-JP")} ／ 参照：よか隊ネット熊本（https://www.yokatainet.jp/my-recovery.html）</p>
    </div>`;

  $("#mrPrint")?.addEventListener("click", () => window.print());
  $("#mrMemo")?.addEventListener("input", (e) => { state.memo = e.target.value; });
}

function renderAll() {
  document.querySelectorAll(".mr-mode-btn").forEach((b) => {
    b.classList.toggle("is-active", b.dataset.mode === state.mode);
  });
  renderPrivacyBar();
  renderGuide();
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
    $("#mrGuideHost").innerHTML = `<div class="mr-notice">データの読み込みに失敗しました。<a href="affected.html">困りごと別の支援案内</a>または<a href="municipalities.html">21市町村の公式情報</a>をご利用ください。</div>`;
    return;
  }

  const saved = loadSavedState();
  if (saved) state = saved;

  document.querySelectorAll(".mr-mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
      state.mode = b.dataset.mode;
      if (state.mode === "supporter") {
        clearSavedState();
        state = createInitialState();
        state.mode = "supporter";
      }
      renderAll();
    });
  });

  document.querySelectorAll(".mr-tab").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  renderAll();
}

init();
