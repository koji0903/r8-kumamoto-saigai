import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const origin = "https://www.yokatainet.jp";
const archive = "official-articles/index.html";
const pages = readdirSync(".").filter(f => f.endsWith(".html") && !f.startsWith("google")).concat(archive);
const html = new Map(pages.map(f => [f, readFileSync(f, "utf8").replace(/<!--[\s\S]*?-->/g, "")]));
const ids = new Map([...html].map(([f, text]) => [f, new Set([...text.matchAll(/\sid=["']([^"']+)["']/g)].map(m => m[1]))]));
const links = text => [...text.matchAll(/<a\s[^>]*?\bhref=["']([^"']+)["']/gi)].map(m => m[1]);
const errors = [];
for (const [page, text] of html) {
  for (const href of links(text)) {
    const url = new URL(href, origin + "/" + page);
    if (url.origin !== origin) continue;
    const file = decodeURIComponent(url.pathname.slice(1)).replace(/\/$/, "/index.html") || "index.html";
    if (!existsSync(file)) errors.push(page + " → " + href);
    // 会議の「その他」は会議データから画面表示時に生成される。
    if (!url.hash || !ids.has(file) || (file === "meetings.html" && url.hash === "#sec-other")) continue;
    if (!ids.get(file).has(decodeURIComponent(url.hash.slice(1)))) errors.push(page + " → " + href);
  }
}
assert.deepEqual(errors, [], "内部リンク・ページ内移動先が見つかりません");

// ヘッダー初期化後にも保存記事への相対リンクが同じ場所を指すことを確認する。
const chrome = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].find(p => p && existsSync(p));
const base = pathToFileURL(resolve(archive));
const articles = text => links(text).map(h => new URL(h, base).href)
  .filter(h => /-\d{8}-[a-f0-9]+\.html$/.test(h)).sort();
const expected = articles(html.get(archive));
assert.ok(expected.length > 0);
if (chrome) {
  const profile = mkdtempSync(join(tmpdir(), "yokatai-links-"));
  try {
    const dom = execFileSync(chrome, ["--headless", "--disable-background-networking",
      "--host-resolver-rules=MAP * ~NOTFOUND", "--user-data-dir=" + profile,
      "--dump-dom", base.href], { encoding: "utf8", timeout: 30000, maxBuffer: 16 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });
    assert.match(dom, /org-header-inner/, "共通ヘッダーが初期化されていません");
    const actual = articles(dom);
    assert.ok(expected.length === actual.length && actual.every((href, i) => href === expected[i]),
      "共通スクリプトの実行後にアーカイブの保存先が変わっています");
  } finally {
    rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
  }
} else {
  assert.ok(!process.env.GITHUB_ACTIONS, "Chromeを検出できません");
  console.warn("Chrome未検出のためHTMLのみ検査");
}
console.log(`内部リンク ${pages.length}ページ・保存記事 ${expected.length}件 OK`);
