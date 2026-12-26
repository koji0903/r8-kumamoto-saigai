#!/usr/bin/env node
// 実ブラウザ（ヘッドレスChrome）で、ルート直下の全公開ページと official-articles/ の一覧・記事1ページを開き、
// org-site.js 等の実行時例外（ReferenceError等）が 0件であること、
// 共通フッター・訂正連絡帯・地域帯・目次が375px幅で重ならず描画されることを検証する。
// ブラウザを複数立てて手分けし、全ページでも1分以内に終える。
import assert from "node:assert/strict";
import fs from "node:fs";
import { openBrowser, sleep } from "./headless-browser.mjs";

const sampleArticle = fs
  .readdirSync("official-articles")
  .filter((f) => f.endsWith(".html") && f !== "index.html")
  .sort()[0];

const TARGET_PAGES = [
  ...fs.readdirSync(".").filter((f) => f.endsWith(".html") && !f.startsWith("google")).sort(),
  "official-articles/index.html",
  ...(sampleArticle ? [`official-articles/${sampleArticle}`] : []),
];
const WORKERS = 4;
const queue = [...TARGET_PAGES];
const failures = [];

async function worker() {
  const browser = await openBrowser();
  const exceptions = [];

  browser.onEvent((method, params) => {
    if (method === "Runtime.exceptionThrown") {
      const desc = params?.exceptionDetails?.exception?.description || params?.exceptionDetails?.text || "unknown exception";
      exceptions.push({ type: "exception", detail: desc.split("\n")[0] });
    } else if (method === "Log.entryAdded" && params?.entry?.level === "error") {
      const text = params.entry.text || "";
      if (!/favicon\.ico|\/api\/|ERR_BLOCKED_BY_CLIENT/.test(`${text} ${params.entry.url || ""}`)) {
        exceptions.push({ type: "log.error", detail: `${text} ${params.entry.url || ""}` });
      }
    }
  });

  try {
    await browser.setViewport(375, 812);
    for (let page = queue.shift(); page; page = queue.shift()) {
      try {
      const beforeCount = exceptions.length;
      await browser.loadPage(`${browser.origin}/${page}`);
      await sleep(300);

      const check = await browser.evaluate(`(() => {
        const footer = document.querySelector('footer .org-footer, footer.org-footer, footer.site-footer .org-footer-sitemap, footer.site-footer .footer-inner');
        const toc = document.querySelector('.org-page-toc, .page-toc');
        const feedback = document.querySelector('.org-feedback-strip');
        const muniBar = document.querySelector('.org-muni-bar');
        const alertBox = document.querySelector('.audience-alert');
        const overlaps = (a, b) => {
          if (!a || !b) return false;
          const ra = a.getBoundingClientRect();
          const rb = b.getBoundingClientRect();
          if (ra.height === 0 || rb.height === 0) return false;
          return !(ra.bottom <= rb.top + 1 || rb.bottom <= ra.top + 1 || ra.right <= rb.left + 1 || rb.right <= ra.left + 1);
        };
        return {
          hasFooter: Boolean(footer),
          hasFeedback: Boolean(feedback),
          hasMuniBar: Boolean(muniBar),
          overlapTocAlert: overlaps(toc, alertBox),
          overlapMuniToc: overlaps(muniBar, toc),
          overlapFeedbackFooter: overlaps(feedback, footer),
        };
      })()`);

      const pageErrors = exceptions.slice(beforeCount);
      assert.deepEqual(pageErrors, [], `${page}: 実行時JSエラーが発生しました: ${JSON.stringify(pageErrors)}`);
      assert.ok(check.hasFooter, `${page}: 共通フッター（.org-footer）が描画されていません`);
      assert.equal(check.overlapTocAlert, false, `${page}: 375pxで目次と注意枠が重なっています`);
      assert.equal(check.overlapMuniToc, false, `${page}: 375pxで選択中地域バーと目次が重なっています`);
      assert.equal(check.overlapFeedbackFooter, false, `${page}: 375pxで訂正連絡帯とフッターが重なっています`);
      } catch (error) {
        failures.push(error.message);
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }
}

await Promise.all(Array.from({ length: WORKERS }, worker));
assert.deepEqual(failures, [], `実ブラウザで問題が見つかりました:\n${failures.join("\n")}`);
console.log(`実ブラウザ実行時スモークテスト OK（全${TARGET_PAGES.length}ページ・375px・JS例外0件・重なり0件）`);
