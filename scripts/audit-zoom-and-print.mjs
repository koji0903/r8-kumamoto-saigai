#!/usr/bin/env node
// 主要ページの200%拡大（WCAG 2.2 AA リフロー 640px相当 ＋ 文字サイズ200%）および
// 印刷プレビュー（media="print" + PDF出力）をヘッドレスChromeで検証する。
import fs from "node:fs";
import path from "node:path";
import { openBrowser, sleep } from "./headless-browser.mjs";

const ROOT = process.cwd();
const DEFAULT_PAGES = [
  "index.html",
  "my-recovery.html",
  "affected.html",
  "priority-support-summary.html",
  "uto-public-services.html",
  "kumamoto-saishuppatsu.html",
  "yatsushiro-well-repair.html",
  "disaster-laws.html",
  "kumamoto-support.html",
  "privacy.html",
];

const cliPages = process.argv.slice(2).filter((a) => a.endsWith(".html"));
const pages = cliPages.length ? cliPages : DEFAULT_PAGES;

const browser = await openBrowser();
const results = [];
const problems = [];

try {
  for (const page of pages) {
    const url = `${browser.origin}/${page}`;

    // 1) 200%拡大リフロー相当（1280pxの200% = 640px幅）
    await browser.call("Emulation.setEmulatedMedia", { media: "screen" });
    await browser.setViewport(640, 900);
    await browser.loadPage(url);
    await sleep(300);
    const reflow640 = await browser.evaluate(`(() => {
      const vw = window.innerWidth;
      const sw = document.documentElement.scrollWidth;
      const main = document.querySelector('main');
      const textLen = (main ? main.innerText : document.body.innerText || '').trim().length;
      return { vw, sw, overflow: sw > vw + 2, textLen };
    })()`);

    // 2) ブラウザ文字サイズ200%（1280px幅で root font-size: 200%）
    await browser.setViewport(1280, 900);
    await sleep(150);
    const textZoom200 = await browser.evaluate(`(() => {
      const prev = document.documentElement.style.fontSize;
      document.documentElement.style.fontSize = '200%';
      const vw = window.innerWidth;
      const sw = document.documentElement.scrollWidth;
      const main = document.querySelector('main');
      const textLen = (main ? main.innerText : document.body.innerText || '').trim().length;
      document.documentElement.style.fontSize = prev;
      return { vw, sw, overflow: sw > vw + 2, textLen };
    })()`);

    // 3) 印刷メディア + PDF出力確認
    await browser.call("Emulation.setEmulatedMedia", { media: "print" });
    await sleep(150);
    const printCheck = await browser.evaluate(`(() => {
      const hiddenOk = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return true;
        return getComputedStyle(el).display === 'none';
      };
      const main = document.querySelector('main');
      const mainVisible = main ? getComputedStyle(main).display !== 'none' : true;
      return {
        feedbackHidden: hiddenOk('.org-feedback-strip'),
        searchToggleHidden: hiddenOk('.org-search-toggle'),
        mainVisible,
      };
    })()`);
    const pdf = await browser.call("Page.printToPDF", { printBackground: true, preferCSSPageSize: false });
    const pdfBytes = Buffer.from(pdf.data || "", "base64").length;
    await browser.call("Emulation.setEmulatedMedia", { media: "screen" });

    const pageIssues = [];
    if (reflow640.overflow) pageIssues.push(`640pxリフローで横スクロール(sw=${reflow640.sw})`);
    if (textZoom200.overflow) pageIssues.push(`文字200%拡大で横スクロール(sw=${textZoom200.sw})`);
    if (!printCheck.feedbackHidden) pageIssues.push("印刷時にフィードバック帯が非表示にならない");
    if (!printCheck.searchToggleHidden) pageIssues.push("印刷時に検索ボタンが非表示にならない");
    if (!printCheck.mainVisible || pdfBytes < 1000) pageIssues.push(`印刷PDF出力異常(bytes=${pdfBytes})`);

    results.push({
      page,
      reflow640,
      textZoom200,
      printCheck: { ...printCheck, pdfBytes },
      issues: pageIssues,
    });
    if (pageIssues.length) problems.push({ page, issues: pageIssues });
    console.log(`${pageIssues.length ? "WARN" : "OK  "} | ${page.padEnd(28)} | 640px:${reflow640.overflow ? "NG" : "OK"} | 200%:${textZoom200.overflow ? "NG" : "OK"} | print:${printCheck.feedbackHidden && printCheck.searchToggleHidden && pdfBytes >= 1000 ? "OK" : "NG"} (${Math.round(pdfBytes / 1024)}KB)${pageIssues.length ? " -> " + pageIssues.join("; ") : ""}`);
  }
} finally {
  await browser.close().catch(() => {});
}

if (!cliPages.length) {
  const report = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    summary: {
      pageCount: results.length,
      problemPageCount: problems.length,
    },
    results,
  };
  fs.writeFileSync(path.join(ROOT, "reports/zoom-and-print-audit.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
}

console.log(`\n完了: ${results.length}ページ検証 / 問題検出 ${problems.length}ページ`);
if (problems.length) process.exitCode = 1;
