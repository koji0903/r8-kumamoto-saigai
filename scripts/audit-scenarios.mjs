#!/usr/bin/env node
// 利用者像ごとの到達確認（シナリオ検証）を実ブラウザで行う。
//
//   npm run audit:scenarios
//
// 1. ルート直下の公開ページをスマートフォン幅（sources/user-scenarios.json の viewport）で開き、
//    JavaScript 実行後のリンクを集めてサイト内のリンク網をつくる。
//    リンクが画面に表示されていれば 1 タップ、メニュー等に隠れていれば
//    「開く」操作を足して 2 タップと数える。
//    4画面以上スクロールした先のリンク（フッター等）は見つけにくいので、
//    経路選びでは手間を1回分足して扱う（レポートのタップ回数には含めない）。
// 2. トップページから各シナリオの目的ページまでの最少タップ経路を求める。
// 3. 目的ページで、電話リンク・公式サイトへのリンク・必要な記載・あってはならない記載を確かめ、
//    経路上に別の自治体専用ページが出ないか（誤誘導）を確かめる。
//
// 結果は reports/scenario-walkthrough.json と reports/scenario-walkthrough.md に保存する。
// Chrome が必要なので preflight には含めない（docs/MAINTENANCE.md 参照）。
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { openBrowser, sleep } from "./headless-browser.mjs";

const ROOT = process.cwd();
const config = JSON.parse(readFileSync(path.join(ROOT, "sources/user-scenarios.json"), "utf8"));
const SETTLE_MS = 500;
const MUNICIPALITY_PREFIX = /^(?:hq-)?(uto|uki|hikawa|yatsushiro|kumamoto|kashima)-/;
const MUNICIPALITY_NAME = { uto: "宇土市", uki: "宇城市", hikawa: "氷川町", yatsushiro: "八代市", kumamoto: "熊本市", kashima: "嘉島町" };

const pages = readdirSync(ROOT)
  .filter(name => name.endsWith(".html") && !/^google[0-9a-f]+\.html$/.test(name) && name !== "404.html")
  .sort();
// 調査用：AUDIT_PAGES=index.html,uto-support.html のように収集ページを絞れる（レポートは保存しない）
const onlyPages = process.env.AUDIT_PAGES ? process.env.AUDIT_PAGES.split(",") : null;

// JavaScript 実行後の DOM から、リンク・電話・公式リンク・本文・読みやすさを集める
// シナリオで指定した位置（anchor）は、その部分だけの読みやすさも測る
const ANCHORS = [...new Set(config.scenarios.map(scenario => scenario.anchor).filter(Boolean))];
const COLLECT = `(() => {
  const ANCHORS = ${JSON.stringify(ANCHORS)};
  const vh = window.innerHeight;
  const isShown = el => {
    if (el.closest('details:not([open])') && !el.closest('summary')) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return false;
      if (node.hasAttribute('hidden') || node.getAttribute('aria-hidden') === 'true') return false;
    }
    return true;
  };
  const text = el => (el.innerText || el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ');
  const links = [];
  const tels = [];
  const hosts = new Set();
  for (const a of document.querySelectorAll('a[href]')) {
    const raw = a.getAttribute('href');
    if (/^tel:/i.test(raw)) { tels.push({ number: raw.replace(/^tel:/i, '').replace(/[^0-9]/g, ''), label: text(a).slice(0, 40), shown: isShown(a) }); continue; }
    let url;
    try { url = new URL(a.href, location.href); } catch { continue; }
    if (url.origin !== location.origin) { if (/^https?:$/.test(url.protocol)) hosts.add(url.host); continue; }
    const file = url.pathname.replace(/^\\//, '') || 'index.html';
    if (!/^[^/]+\\.html$/.test(file)) continue;
    const shown = isShown(a);
    const rect = a.getBoundingClientRect();
    links.push({ file, hash: url.hash, text: text(a).slice(0, 60), shown, screens: shown ? Math.floor((rect.top + scrollY) / vh) : null });
  }
  // 読みやすさ：本文の文字サイズと、押しにくい小さなリンク・ボタン
  const readabilityOf = root => {
    let textNodes = 0, smallText = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.textContent.trim().length < 4 || !node.parentElement || !isShown(node.parentElement)) continue;
      textNodes++;
      if (parseFloat(getComputedStyle(node.parentElement).fontSize) < 14) smallText++;
    }
    let smallTargets = 0, targets = 0;
    for (const el of root.querySelectorAll('a[href], button')) {
      if (!isShown(el)) continue;
      const display = getComputedStyle(el).display;
      if (display === 'inline' && el.closest('p, li')) continue; // 文中のリンクは対象外
      targets++;
      const rect = el.getBoundingClientRect();
      if (rect.height < 32 || rect.width < 32) smallTargets++;
    }
    return { textNodes, smallText, targets, smallTargets, baseFontSize: parseFloat(getComputedStyle(root).fontSize) };
  };
  const sections = {};
  for (const id of ANCHORS) { const el = document.getElementById(id); if (el) sections[id] = readabilityOf(el); }
  return {
    title: document.title,
    ids: [...document.querySelectorAll('[id]')].map(el => el.id),
    links, tels, hosts: [...hosts],
    text: (document.body.innerText || '').replace(/\\s+/g, ' '),
    readability: readabilityOf(document.querySelector('main') || document.body),
    sectionReadability: sections,
  };
})()`;

let browser;
try {
  browser = await openBrowser({ root: ROOT });
} catch (error) {
  console.error(error.message);
  process.exit(2);
}

const site = new Map();
await browser.setViewport(config.viewport);
for (const [index, page] of (onlyPages || pages).entries()) {
  const startedAt = Date.now();
  const ok = await browser.loadPage(`${browser.origin}/${page}`);
  await sleep(SETTLE_MS);
  try {
    site.set(page, { ...(await browser.evaluate(COLLECT)), loaded: ok, dialogs: browser.takeDialogs() });
  } catch (error) {
    site.set(page, { loaded: false, error: error.message, links: [], tels: [], hosts: [], text: "" });
  }
  const seconds = (Date.now() - startedAt) / 1000;
  if (onlyPages || seconds > 5) console.log(`収集 ${index + 1}/${(onlyPages || pages).length} ${page} ${seconds.toFixed(1)}秒`);
}
await browser.close();
if (onlyPages) process.exit(0);

// ---- 最少タップ経路（表示中のリンク 1、メニュー等に隠れたリンク 2） ----
// 利用者は各ページの上の方しか見ないことが多いので、まず各ページの上から
// DEEP_SCREENS 画面以内のリンクだけで経路を探し、無ければフッター等の深いリンクも使う。
const DEEP_SCREENS = 4;
const tapsOf = link => (link.shown ? 1 : 2);
// 経路選びの重み：タップ回数が同じなら、メニュー等を開かずに進める経路を選ぶ
const weightOf = link => tapsOf(link) * 10 + (link.shown ? 0 : 1);
const isDeep = link => link.shown && link.screens >= DEEP_SCREENS;
const shortestPaths = (start, allowDeep) => {
  const cost = new Map([[start, 0]]);
  const previous = new Map();
  const queue = [[0, start]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [weight, page] = queue.shift();
    if (weight > cost.get(page)) continue;
    const best = new Map();
    for (const link of site.get(page)?.links || []) {
      if (link.file === page || !site.has(link.file) || (!allowDeep && isDeep(link))) continue;
      const step = weightOf(link);
      const known = best.get(link.file);
      // 同じ行き先なら、タップが少なく、画面の上の方にあるリンクを使う
      if (!known || step < known.step || (step === known.step && (link.screens ?? 99) < (known.link.screens ?? 99))) best.set(link.file, { step, link });
    }
    for (const [file, { step, link }] of best) {
      const next = weight + step;
      if (next < (cost.get(file) ?? Infinity)) {
        cost.set(file, next);
        previous.set(file, { from: page, link });
        queue.push([next, file]);
      }
    }
  }
  const routeTo = file => {
    const steps = [];
    for (let node = file; node !== start; node = previous.get(node).from) steps.unshift(previous.get(node));
    return steps.map(({ from, link }) => ({ from, to: link.file, text: link.text, hash: link.hash, hiddenInMenu: !link.shown, screensDown: link.screens, taps: tapsOf(link) }));
  };
  return { cost, routeTo };
};
const nearGraph = shortestPaths(config.startPage, false);
const fullGraph = shortestPaths(config.startPage, true);
const nearest = (graph, targets) => targets.filter(file => graph.cost.has(file)).sort((a, b) => graph.cost.get(a) - graph.cost.get(b))[0];

const results = config.scenarios.map(scenario => {
  const issues = []; // 要改善：到達できない・誤誘導・必要な情報がない
  const notes = []; // 注意：見つけにくい・読みにくい
  let target = nearest(nearGraph, scenario.targets);
  let graph = nearGraph;
  if (!target) {
    target = nearest(fullGraph, scenario.targets);
    graph = fullGraph;
    if (target) notes.push(`各ページの上から${DEEP_SCREENS}画面以内のリンクだけではたどり着けない（フッター等の深いリンクが必要）`);
  }
  if (!target) return { id: scenario.id, persona: scenario.persona, goal: scenario.goal, ok: false, reached: null, taps: null, maxTaps: scenario.maxTaps, route: [], notes: [], issues: [`目的ページ（${scenario.targets.join("・")}）にトップページからたどり着けない`] };
  const page = site.get(target);
  const route = graph.routeTo(target);
  const taps = route.reduce((sum, step) => sum + step.taps, 0);
  if (taps > scenario.maxTaps) issues.push(`タップ回数 ${taps} 回が目安（${scenario.maxTaps} 回）を超える`);
  for (const step of route) {
    if (!step.hiddenInMenu && step.screensDown >= DEEP_SCREENS) notes.push(`「${step.text}」が ${step.from} の ${step.screensDown + 1} 画面目にあり、見つけにくい`);
    const prefix = step.to.match(MUNICIPALITY_PREFIX)?.[1];
    if (prefix && scenario.municipality !== prefix) issues.push(`経路上で別の自治体（${MUNICIPALITY_NAME[prefix]}）のページ ${step.to} を通る`);
  }
  if (scenario.anchor) {
    if (!page.ids?.includes(scenario.anchor)) issues.push(`到達先に #${scenario.anchor} の位置がない`);
    else if (route.length && !site.get(route.at(-1).from).links.some(link => link.file === target && link.hash === `#${scenario.anchor}` && tapsOf(link) <= route.at(-1).taps)) notes.push(`最後のリンクが #${scenario.anchor} を直接指しておらず、到達後にスクロールが必要`);
  }
  const telPattern = scenario.telPattern ? new RegExp(scenario.telPattern) : null;
  const tels = telPattern ? page.tels.filter(tel => telPattern.test(tel.number)) : [];
  if (telPattern && !tels.length) issues.push(`到達先に電話リンク（${scenario.telPattern}）がない`);
  if (scenario.officialHost && !page.hosts.includes(scenario.officialHost)) issues.push(`到達先に公式サイト（${scenario.officialHost}）へのリンクがない`);
  for (const pattern of scenario.mustText || []) if (!new RegExp(pattern).test(page.text)) issues.push(`到達先に「${pattern}」の記載がない`);
  for (const pattern of scenario.mustNotText || []) {
    const match = page.text.match(new RegExp(pattern));
    if (match) issues.push(`到達先に誤解を招く記載「${match[0]}」がある`);
  }
  const readability = scenario.readability
    ? [config.startPage, ...route.map(step => step.to)].map(file => file === target && scenario.anchor && site.get(file).sectionReadability?.[scenario.anchor]
      ? { page: `${file}#${scenario.anchor}`, ...site.get(file).sectionReadability[scenario.anchor] }
      : { page: file, ...site.get(file).readability })
    : undefined;
  if (readability) {
    for (const item of readability) {
      if (item.textNodes && item.smallText / item.textNodes > 0.2) notes.push(`${item.page} は本文の ${Math.round(item.smallText / item.textNodes * 100)}% が14px未満`);
      if (item.smallTargets > 0) notes.push(`${item.page} に押しにくい小さなリンク・ボタン（32px未満）が ${item.smallTargets} 個`);
    }
  }
  return {
    id: scenario.id, persona: scenario.persona, goal: scenario.goal,
    ok: !issues.length, reached: target, taps, maxTaps: scenario.maxTaps, route,
    telCount: tels.length, telSamples: [...new Set(tels.map(tel => `${tel.label}（${tel.number}）`))].slice(0, 3),
    readability, issues, notes,
  };
});

const report = {
  schemaVersion: "1.0.0",
  generatedAt: new Date().toISOString(),
  viewport: config.viewport,
  pageCount: site.size,
  unreachablePages: pages.filter(page => !fullGraph.cost.has(page)),
  dialogs: [...site].filter(([, data]) => data.dialogs?.length).map(([page, data]) => ({ page, dialogs: data.dialogs })),
  summary: { scenarioCount: results.length, okCount: results.filter(result => result.ok).length },
  results,
};
writeFileSync(path.join(ROOT, "reports/scenario-walkthrough.json"), JSON.stringify(report, null, 2) + "\n");

const md = [
  "# 利用シナリオ到達確認",
  "",
  `\`npm run audit:scenarios\` が生成（${report.generatedAt.slice(0, 10)}・画面幅 ${config.viewport}px・トップページから）。シナリオの定義は [sources/user-scenarios.json](../sources/user-scenarios.json)。`,
  "",
  "タップ回数は、画面に出ているリンクを1回、メニュー・タブ等を開いて押すリンクを2回として数えた最少値（スクロールは数えない）。同じ回数なら、メニュー等を開かずに進める経路を示す。",
  "",
  "| # | 利用者像 | 目的 | 到達先 | タップ | 結果 |",
  "|---|---|---|---|---|---|",
  ...results.map((result, index) => `| ${index + 1} | ${result.persona} | ${result.goal} | ${result.reached ?? "—"} | ${result.taps ?? "—"}（目安${result.maxTaps ?? "—"}） | ${result.ok ? (result.notes.length ? "OK（注意あり）" : "OK") : "要改善"} |`),
  "",
  "## 経路と確認結果",
  ...results.flatMap((result, index) => [
    "",
    `### ${index + 1}. ${result.persona}`,
    "",
    `- 目的：${result.goal}`,
    `- 経路：${result.route.length ? [config.startPage, ...result.route.map(step => `「${step.text}」${step.hiddenInMenu ? "（メニュー・タブ等を開いて）" : ""}→ ${step.to}`)].join(" → ") : "到達できない"}`,
    ...(result.telSamples?.length ? [`- 電話リンク：${result.telCount}件（例：${result.telSamples.join("、")}）`] : []),
    ...result.issues.map(issue => `- ❌ 要改善：${issue}`),
    ...result.notes.map(note => `- ⚠ 注意：${note}`),
    ...(result.issues.length || result.notes.length ? [] : ["- 問題なし"]),
  ]),
  "",
  `トップページからたどれないページ：${report.unreachablePages.length ? report.unreachablePages.join("、") : "なし"}`,
  "",
].join("\n");
writeFileSync(path.join(ROOT, "reports/scenario-walkthrough.md"), md);

console.log(`\n${results.length}シナリオ中 ${report.summary.okCount} 件OK（${site.size}ページを収集）`);
for (const result of results) {
  console.log(`${result.ok ? "OK " : "要改善"} ${result.persona} → ${result.reached ?? "到達不可"}（${result.taps ?? "-"}タップ）`);
  for (const issue of result.issues) console.log(`     ❌ ${issue}`);
  for (const note of result.notes) console.log(`     ⚠ ${note}`);
}
if (report.unreachablePages.length) console.log(`\nトップページからたどれないページ: ${report.unreachablePages.join(", ")}`);
