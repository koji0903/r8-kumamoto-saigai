import { createInitialState, loadSavedState, saveState, clearSavedState } from "./storage.js";
import {
  matchPrograms,
  buildIcsCalendar,
  matchesMunicipality,
  getMunicipalityLabel,
  evaluateDeadline,
} from "./eligibility.js";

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
let activeTab = "guide";
let lastSaveMsg = "";
let selectedIcsIds = new Set();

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

  el.innerHTML = `
    <div><strong>保存設定：</strong>${esc(savedInfo)}</div>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
      ${state.mode !== "supporter" ? `<button type="button" class="mr-btn is-secondary" id="mrTogglePersist">${state.persist ? "保存をやめる" : "この端末に保存する"}</button>` : ""}
      <button type="button" class="mr-btn is-danger" id="mrResetAll">${state.mode === "supporter" ? "相談を終了して消去" : "このモードの情報を消去"}</button>
    </div>`;

  $("#mrTogglePersist")?.addEventListener("click", () => {
    state.persist = !state.persist;
    if (state.persist) {
      persistIfAllowed();
    } else {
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

function renderProgramCard(entry) {
  const p = entry.program;
  const saved = state.savedProgramIds.includes(p.programId);
  const [stCss, stLabel] = STATUS_LABELS[p.status] || STATUS_LABELS.unknown;
  const muniLabel = p.isCommon
    ? (state.answers.municipality && state.answers.municipality !== "unknown"
        ? `共通制度（${getMunicipalityLabel(state.answers.municipality)}向け案内）`
        : "県内共通制度")
    : `${p.municipalityIds.map(getMunicipalityLabel).join("・")}限定`;

  const dlText = entry.nextDeadline
    ? `${entry.nextDeadline.dl.deadlineType}：${formatDateWithWeekday(entry.nextDeadline.dl.date)}${entry.nextDeadline.dl.round ? `（${entry.nextDeadline.dl.round}）` : ""} — ${entry.nextDeadline.ev.label}`
    : (p.status === "closed" ? "受付終了" : "随時受付・または公式情報で最新期限をご確認ください");

  return `
    <article class="mr-program-card${p.status === "closed" ? " is-closed" : ""}">
      <div class="mr-program-meta">
        ${statusBadge(stCss, stLabel)}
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
      ${entry.checks.length ? `<div class="mr-notice"><strong>確認したいこと：</strong>${esc(entry.checks.join(" "))}</div>` : ""}
      <div class="mr-nav-row" style="margin-top:.75rem;">
        <a class="mr-btn" href="${esc(p.guideUrl)}">${esc(p.guideLabel)}</a>
        ${p.externalUrl ? `<a class="mr-btn is-secondary" href="${esc(p.externalUrl)}" target="_blank" rel="noopener">${esc(p.externalLabel)} ↗</a>` : ""}
        <button type="button" class="mr-btn is-secondary" data-save-prog="${esc(p.programId)}">${saved ? "相談シートから外す" : "相談シートに追加"}</button>
      </div>
      <p style="margin:.5rem 0 0;font-size:.875rem;color:#4d625b;">出典：${esc(p.sourceLabel)}（確認日：${esc(p.verifiedAt)}）</p>
    </article>`;
}

function renderResults() {
  const host = $("#mrResultsHost");
  if (!host) return;
  const { groups, totalUnique, contradictions } = matchPrograms(state.answers, data.programs, data.deadlines);
  const doneSet = new Set(Array.isArray(state.answers.done) ? state.answers.done : []);

  // 「まず、この3つを確認しましょう」（完了済みの手続きは除外）
  const first3 = [...groups.A, ...groups.B, ...groups.D]
    .filter((e) => {
      if (e.program.programId === "common-risai-certificate" && doneSet.has("risai_received")) return false;
      return true;
    })
    .slice(0, 3);

  const sections = [
    ["A", "早めに確認してほしい制度"],
    ["B", "利用できる可能性がある制度"],
    ["C", "追加条件の確認が必要な制度・地域別参考"],
    ["D", "関連する相談・生活支援"],
    ["F", "最新情報を確認中の制度"],
    ["E", "現在受付終了となっている制度（参考）"],
  ];

  host.innerHTML = `
    <div class="mr-notice">最終的な対象可否・支給決定は各制度の担当機関が行います。ここでは回答内容をもとに確認候補を整理しています。</div>
    ${contradictions.length ? `<div class="mr-notice"><strong>回答内容の確認：</strong>${esc(contradictions.join(" "))}</div>` : ""}
    ${first3.length ? `
      <section class="mr-card mr-first3" aria-label="まず最初に確認すること">
        <h2 style="margin-top:0;">まず、この${first3.length}つを確認しましょう</h2>
        <ol>${first3.map((e) => `<li><strong>${esc(e.program.citizenName)}</strong> — ${esc(e.program.firstStep)}${e.program.phone ? `（<a href="tel:${e.program.phone.replace(/\D/g, "")}">${esc(e.program.phone)}</a>）` : ""}</li>`).join("")}</ol>
      </section>` : ""}
    <div class="mr-stats">
      <div class="mr-stat"><strong>${groups.A.length}</strong><span>早めに確認</span></div>
      <div class="mr-stat"><strong>${groups.B.length}</strong><span>関連候補</span></div>
      <div class="mr-stat"><strong>${groups.C.length}</strong><span>追加確認</span></div>
      <div class="mr-stat"><strong>${totalUnique}</strong><span>重複なし合計</span></div>
    </div>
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
  $("#mrBackToGuide")?.addEventListener("click", () => { state.step = 1; switchTab("guide"); renderGuide(true); });
  $("#mrGoChecklist")?.addEventListener("click", () => switchTab("checklist"));
  $("#mrGoSummary")?.addEventListener("click", () => switchTab("summary"));
}

function renderCalendar() {
  const host = $("#mrCalendarHost");
  if (!host) return;
  const muni = state.answers.municipality || "unknown";
  const now = new Date();
  const items = data.deadlines
    .filter((d) => matchesMunicipality(muni, d.municipalityId))
    .map((d) => ({ dl: d, ev: evaluateDeadline(d, now) }))
    .sort((a, b) => {
      if (a.ev.isActive !== b.ev.isActive) return a.ev.isActive ? -1 : 1;
      return (a.dl.date || "9999-12-31").localeCompare(b.dl.date || "9999-12-31");
    });

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">申請期限・募集期間カレンダー（日本時間）</h2>
      <p class="mr-help">表示地域：<strong>${esc(getMunicipalityLabel(muni))}</strong> ／ ICS登録には公開期限のみを含み、回答・個人情報は含めません。終了・過去予定は自動登録されません。</p>
      <div class="mr-nav-row" style="margin-top:0;margin-bottom:1rem;">
        <button type="button" class="mr-btn" id="mrDownloadIcs">選択した予定をICS保存</button>
      </div>
      ${items.length === 0 ? `<div class="mr-notice">現在登録されている期限情報はありません。ほかの制度や最新の受付状況については、自治体の公式情報をご確認ください。</div>` : items.map(({ dl, ev }) => `
        <article class="mr-check-item">
          <div class="mr-program-meta">
            ${ev.isActive ? `<label style="display:inline-flex;align-items:center;gap:.35rem;cursor:pointer;"><input type="checkbox" data-ics="${esc(dl.deadlineId)}"${selectedIcsIds.has(dl.deadlineId) ? " checked" : ""}><span>ICSに含める</span></label>` : ""}
            <strong>${esc(formatDateWithWeekday(dl.date))}${dl.endAt ? ` ${esc(dl.endAt.slice(11, 16))}まで` : ""}</strong>
            <span class="mr-type-badge">${esc(dl.deadlineType)}</span>
            ${statusBadge(ev.css, ev.label)}
          </div>
          <div><strong>${esc(dl.title)}</strong></div>
          <div><a href="${esc(dl.url)}"${dl.url.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>詳細・公式ページを見る →</a></div>
        </article>`).join("")}
    </div>`;

  host.querySelectorAll("[data-ics]").forEach((cb) => {
    cb.addEventListener("change", () => {
      if (cb.checked) selectedIcsIds.add(cb.dataset.ics);
      else selectedIcsIds.delete(cb.dataset.ics);
    });
  });

  $("#mrDownloadIcs")?.addEventListener("click", () => {
    const activeItems = items.filter((x) => x.ev.isActive).map((x) => x.dl);
    const chosen = selectedIcsIds.size > 0
      ? activeItems.filter((d) => selectedIcsIds.has(d.deadlineId))
      : activeItems;
    const ics = buildIcsCalendar(chosen, now);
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
  const { groups } = matchPrograms(state.answers, data.programs, data.deadlines);
  const relevantIds = new Set(Object.values(groups).flat().map((e) => e.program.checklistId).filter(Boolean));
  const statuses = data.checklist.statuses;

  // 回答に関連する項目＋常時表示項目＋すでに進捗が入っている項目（進捗を消さない）
  const active = data.checklist.items.filter((item) => {
    return item.always || relevantIds.has(item.id) || (state.checklistStatus[item.id] && state.checklistStatus[item.id] !== "未確認");
  });

  let completed = 0;
  let waiting = 0;
  let remaining = 0;
  for (const item of active) {
    const st = state.checklistStatus[item.id] || "未確認";
    if (st === "今回は必要ない") continue;
    if (st === "手続き完了") completed++;
    else if (st === "申請済み" || st === "結果待ち") waiting++;
    else remaining++;
  }
  const denom = completed + waiting + remaining;

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">生活再建チェックリスト（確認対象：${denom}件）</h2>
      <p class="mr-help">手続き完了：<strong>${completed}件</strong> ／ 申請・結果待ち：<strong>${waiting}件</strong> ／ これから確認：<strong>${remaining}件</strong>（「今回は必要ない」は件数から除外しています）</p>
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
  const muni = state.answers.municipality || "unknown";
  const { groups } = matchPrograms(state.answers, data.programs, data.deadlines);
  const candidateMap = new Map(Object.values(groups).flat().map((e) => [e.program.programId, e.program]));
  const picked = state.savedProgramIds.length
    ? state.savedProgramIds.map((id) => candidateMap.get(id)).filter(Boolean)
    : [...groups.A, ...groups.B].slice(0, 6).map((e) => e.program);

  host.innerHTML = `
    <div class="mr-card">
      <h2 style="margin-top:0;">相談用シート（A4印刷対応・個人情報入力不要）</h2>
      <p class="mr-notice">このシートは窓口や支援員と相談内容を整理するためのメモです。行政の正式な申請書や受給資格の証明書ではありません。氏名・住所・生年月日の記入は不要です。</p>
      <div class="mr-nav-row mr-no-print" style="margin-top:0;margin-bottom:1rem;">
        <button type="button" class="mr-btn" id="mrPrint">A4で印刷／PDF保存</button>
      </div>
      <p><strong>相談したい地域：</strong>${esc(getMunicipalityLabel(muni))}</p>
      <h3>確認したい制度（${picked.length}件）</h3>
      <ul>${picked.map((p) => `<li><strong>${esc(p.citizenName)}</strong>（${esc(p.supportType)}）— ${esc(p.contactName)}${p.phone ? ` ${esc(p.phone)}` : ""}</li>`).join("") || "<li>まだ選択されていません。「わたしの支援制度」から追加できます。</li>"}</ul>
      <h3>窓口で聞きたいこと・手書きメモ欄</h3>
      <textarea class="mr-sheet-notes mr-no-print" id="mrMemo" placeholder="例：工事の前に必要な写真はありますか？（このメモは端末に保存されません）">${esc(state.memo)}</textarea>
      <div class="mr-print-memo" id="mrPrintMemo">${esc(state.memo) || "（手書きメモ欄）"}</div>
      <p style="font-size:.875rem;color:#4d625b;">作成日：${new Date().toLocaleDateString("ja-JP")} ／ 参照：よか隊ネット熊本（https://www.yokatainet.jp/my-recovery.html）</p>
    </div>`;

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

  const saved = loadSavedState("self");
  if (saved) state = saved;

  document.querySelectorAll(".mr-mode-btn").forEach((b) => {
    b.addEventListener("click", () => {
      const nextMode = b.dataset.mode;
      if (nextMode === "supporter") {
        // 本人・家族の保存データには絶対に触れない（メモリ内のみで新規セッション開始）
        state = createInitialState("supporter");
      } else {
        const modeSaved = loadSavedState(nextMode);
        state = modeSaved || createInitialState(nextMode);
      }
      lastSaveMsg = "";
      selectedIcsIds.clear();
      renderAll();
    });
  });

  document.querySelectorAll(".mr-tab").forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  renderAll();
}

init();
