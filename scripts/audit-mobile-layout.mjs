#!/usr/bin/env node
// 全公開ページを実ブラウザ（Chrome）で開き、画面幅ごとの表示崩れとエラーを点検する。
//
//   npm run audit:mobile                 … ルート直下の公開ページ × 7幅
//   npm run audit:mobile -- uki-support.html temporary-housing.html   … 指定ページだけ
//
// 見るもの
//   - 横スクロール（ページ幅が画面幅を超える）と、はみ出している要素
//   - コンソールエラー・JavaScriptの例外
//   - サイト内のCSS/JS/画像/データの読み込み失敗
//
// ヘッドレスChromeの --window-size は幅500px未満を再現できないため、
// DevTools Protocol の Emulation.setDeviceMetricsOverride で画面幅を指定する。
// 外部サイトへの通信は遮断する（自治体サイト等に負荷をかけない・結果を安定させる）。
// 表示に影響する Web フォントだけは通す。
//
// 結果は reports/mobile-layout-audit.json に保存する。Chrome が必要なので preflight には含めない。
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { openBrowser, sleep } from "./headless-browser.mjs";

const ROOT = process.cwd();
const WIDTHS = [320, 375, 390, 430, 768, 1024, 1440];
// Vercel Functions（api/）は手元の静的サーバーでは動かないので、読み込み失敗として数えない
const SERVER_ONLY = /^\/api\//;
const SETTLE_MS = 350;
const LOAD_TIMEOUT_MS = 20000;

const requested = process.argv.slice(2).filter(arg => arg.endsWith(".html"));
const pages = (requested.length ? requested : readdirSync(ROOT).filter(name => name.endsWith(".html")))
  .filter(name => !/^google[0-9a-f]+\.html$/.test(name))
  .sort();

let browser;
try {
  browser = await openBrowser({ root: ROOT, loadTimeoutMs: LOAD_TIMEOUT_MS });
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
const { origin } = browser;

let current = null; // 現在のページで集めている問題
browser.onEvent((method, params) => {
  if (!current) return;
  if (method === "Runtime.exceptionThrown") {
    const detail = params.exceptionDetails;
    current.errors.push(`例外: ${detail.exception?.description?.split("\n")[0] || detail.text}`);
  } else if (method === "Runtime.consoleAPICalled" && params.type === "error") {
    current.errors.push(`console.error: ${params.args.map(arg => arg.value ?? arg.description ?? "").join(" ").slice(0, 200)}`);
  } else if (method === "Log.entryAdded" && params.entry.level === "error") {
    const { text, url = "" } = params.entry;
    // 遮断した外部通信のエラーは数えない
    if (/ERR_BLOCKED_BY_CLIENT/.test(text) || (url && !url.startsWith(origin)) || url.endsWith("/favicon.ico") || SERVER_ONLY.test(url.slice(origin.length))) return;
    current.errors.push(`${text.slice(0, 160)}${url ? ` (${url.replace(origin, "")})` : ""}`);
  } else if (method === "Network.responseReceived") {
    const { url, status } = params.response;
    if (url.startsWith(origin) && status >= 400 && !url.endsWith("/favicon.ico") && !SERVER_ONLY.test(url.slice(origin.length))) current.failedRequests.push(`${status} ${url.replace(origin, "")}`);
  }
});

// はみ出し要素：右端が画面幅を超え、かつ横スクロール可能/クリップする祖先の内側にないもの
const MEASURE = `(() => {
  const vw = document.documentElement.clientWidth;
  const pageWidth = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
  const clipped = el => {
    for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) return true;
    }
    return false;
  };
  const describe = el => {
    const id = el.id ? '#' + el.id : '';
    const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '';
    const parent = el.parentElement;
    const pcls = parent && typeof parent.className === 'string' && parent.className.trim() ? parent.tagName.toLowerCase() + '.' + parent.className.trim().split(/\\s+/)[0] + ' > ' : '';
    return pcls + el.tagName.toLowerCase() + id + cls;
  };
  const offenders = [];
  if (pageWidth > vw + 1) {
    for (const el of document.body.querySelectorAll('*')) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.right <= vw + 1) continue;
      const style = getComputedStyle(el);
      if (style.position === 'fixed' || style.visibility === 'hidden') continue;
      if (clipped(el)) continue;
      // 閉じた <details> の中身は表示されず、ページ幅にも影響しない（メガメニュー等）
      const closed = el.closest('details:not([open])');
      if (closed && !el.closest('summary')) continue;
      // 子孫がはみ出しているだけの親は除き、いちばん内側の要素を記録する
      const childOver = [...el.children].some(child => child.getBoundingClientRect().right > vw + 1);
      if (childOver) continue;
      offenders.push({ element: describe(el), right: Math.round(rect.right), text: (el.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40) });
      if (offenders.length >= 6) break;
    }
    // 要素が見つからない場合は疑似要素（::before/::after）のはみ出しを疑い、
    // 中身が自分の幅からはみ出している最も内側の要素を報告する
    if (!offenders.length) {
      const containers = [...document.body.querySelectorAll('*')].filter(el => {
        if (getComputedStyle(el).overflowX !== 'visible' || el.scrollWidth <= el.clientWidth + 1) return false;
        return el.getBoundingClientRect().left + el.scrollWidth > vw + 1;
      });
      for (const el of containers.filter(el => !containers.some(other => other !== el && el.contains(other))).slice(0, 6)) {
        const pseudo = ['::before', '::after'].map(name => [name, getComputedStyle(el, name)])
          .filter(([, style]) => style.content !== 'none' && style.position === 'absolute')
          .map(([name, style]) => name + '(right:' + style.right + ', width:' + style.width + ')').join(' ');
        offenders.push({ element: describe(el) + ' の中身（疑似要素など）' + (pseudo ? ' ' + pseudo : ''), right: Math.round(el.getBoundingClientRect().left + el.scrollWidth), text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
      }
    }
  }
  return { vw, pageWidth, offenders };
})()`;

const results = [];
const startedAt = new Date();
for (const [index, page] of pages.entries()) {
  current = { page, errors: [], failedRequests: [], widths: [] };
  await browser.setViewport(WIDTHS[0]);
  const ok = await browser.loadPage(`${origin}/${page}`);
  if (!ok) current.errors.push(`読み込みが ${LOAD_TIMEOUT_MS / 1000} 秒以内に完了しませんでした`);
  for (const width of WIDTHS) {
    await browser.setViewport(width);
    await sleep(SETTLE_MS);
    const measured = await browser.evaluate(MEASURE);
    if (measured.pageWidth > measured.vw + 1) current.widths.push({ width, pageWidth: measured.pageWidth, offenders: measured.offenders });
  }
  current.errors = [...new Set(current.errors)];
  current.failedRequests = [...new Set(current.failedRequests)];
  results.push(current);
  const flags = [current.widths.length ? `横スクロール ${current.widths.map(w => w.width).join("/")}px` : "", current.errors.length ? `エラー ${current.errors.length}` : "", current.failedRequests.length ? `読込失敗 ${current.failedRequests.length}` : ""].filter(Boolean);
  console.log(`${String(index + 1).padStart(3)}/${pages.length} ${page}${flags.length ? "  ⚠ " + flags.join("・") : "  OK"}`);
}
current = null;

await browser.close();

const problems = results.filter(result => result.widths.length || result.errors.length || result.failedRequests.length);
const report = {
  schemaVersion: "1.0.0",
  generatedAt: startedAt.toISOString(),
  widths: WIDTHS,
  summary: {
    pageCount: results.length,
    overflowPageCount: results.filter(result => result.widths.length).length,
    errorPageCount: results.filter(result => result.errors.length).length,
    failedRequestPageCount: results.filter(result => result.failedRequests.length).length,
  },
  problems,
};
if (!requested.length) writeFileSync(path.join(ROOT, "reports/mobile-layout-audit.json"), JSON.stringify(report, null, 2) + "\n");
console.log(`\n${results.length}ページ × ${WIDTHS.length}幅：横スクロール ${report.summary.overflowPageCount}ページ / エラー ${report.summary.errorPageCount}ページ / 読込失敗 ${report.summary.failedRequestPageCount}ページ`);
for (const problem of problems) {
  console.log(`\n■ ${problem.page}`);
  for (const width of problem.widths) {
    console.log(`  横スクロール ${width.width}px（ページ幅 ${width.pageWidth}px）`);
    for (const offender of width.offenders) console.log(`    - ${offender.element} 右端${offender.right}px「${offender.text}」`);
  }
  for (const error of problem.errors) console.log(`  エラー: ${error}`);
  for (const failed of problem.failedRequests) console.log(`  読込失敗: ${failed}`);
}
