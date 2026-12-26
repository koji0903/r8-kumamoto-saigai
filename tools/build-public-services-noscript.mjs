#!/usr/bin/env node
// 公的施設マップ4ページ（宇土・宇城・八代・氷川）の JS 施設データ（FACILITIES）から、
// JavaScript無効・地図読み込み不可時でも全施設の名称・住所・電話番号・公式リンクを確認できる
// <noscript> 静的施設一覧ブロックを自動生成する（--check で一致検査）。
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const checkOnly = process.argv.includes("--check");

const TARGETS = [
  { id: "uto", name: "宇土市", html: "uto-public-services.html", js: "assets/js/municipalities/uto-public-services.js" },
  { id: "uki", name: "宇城市", html: "uki-public-services.html", js: "assets/js/municipalities/uki-public-services.js" },
  { id: "yatsushiro", name: "八代市", html: "yatsushiro-public-services.html", js: "assets/js/municipalities/yatsushiro-public-services.js" },
  { id: "hikawa", name: "氷川町", html: "hikawa-public-services.html", js: "assets/js/municipalities/hikawa-public-services.js" },
];

const START = "<!-- NOSCRIPT_FACILITIES_START -->";
const END = "<!-- NOSCRIPT_FACILITIES_END -->";

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function extractFacilities(jsPath) {
  const src = fs.readFileSync(path.join(ROOT, jsPath), "utf8");
  const startIdx = src.indexOf("const FACILITIES = [");
  if (startIdx === -1) throw new Error(`${jsPath}: const FACILITIES = [ が見つかりません`);
  // 配列の終端 `];` を括弧の深さで安全に探索
  let i = src.indexOf("[", startIdx);
  let depth = 0;
  let inStr = null;
  let escaped = false;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === inStr) {
        inStr = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
    } else if (ch === "[") {
      depth++;
    } else if (ch === "]") {
      depth--;
      if (depth === 0) break;
    }
  }
  const arrayLiteral = src.slice(src.indexOf("[", startIdx), i + 1);
  return vm.runInNewContext(`(${arrayLiteral})`);
}

function renderNoscriptBlock(muniName, facilities) {
  const rows = facilities
    .map((f) => {
      const telDigits = String(f.phone || "").replace(/[^0-9+]/g, "");
      const phoneHtml = telDigits
        ? `<a href="tel:${esc(telDigits)}">${esc(f.phone)}</a>`
        : "—";
      const urlHtml = f.url
        ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.urlLabel || "公式案内 ↗")}</a>`
        : "—";
      return [
        `            <li>`,
        `              <strong>${esc(f.name)}</strong>（${esc(f.address || "住所要確認")}）`,
        `              <br>電話：${phoneHtml}${f.hours ? ` ／ 時間目安：${esc(f.hours)}` : ""}${f.closed ? ` ／ 休館：${esc(f.closed)}` : ""}`,
        `              <br>公式：${urlHtml}`,
        `            </li>`,
      ].join("\n");
    })
    .join("\n");

  return [
    `    ${START}`,
    `    <noscript>`,
    `      <section class="ds-container" style="margin-block:2rem;" aria-label="${esc(muniName)} 全公的施設一覧（JavaScript無効時）">`,
    `        <div class="ds-visual-block">`,
    `          <h2 class="ds-visual-block__head">${esc(muniName)} 全${facilities.length}施設一覧（地図・JavaScript無効時の案内）</h2>`,
    `          <p class="ds-visual-block__sub">JavaScriptや地図が読み込めない環境でも、全施設の名称・住所・電話番号・公式リンクを確認できます。開館時間は通常の目安であり、臨時休館・災害時の制限は公式ページまたは電話でご確認ください。</p>`,
    `          <ul style="display:grid;gap:0.75rem;padding-left:1.25rem;line-height:1.7;">`,
    rows,
    `          </ul>`,
    `        </div>`,
    `      </section>`,
    `    </noscript>`,
    `    ${END}`,
  ].join("\n");
}

let totalFacilities = 0;
let changed = 0;

for (const t of TARGETS) {
  const facilities = extractFacilities(t.js);
  totalFacilities += facilities.length;
  const block = renderNoscriptBlock(t.name, facilities);
  const htmlPath = path.join(ROOT, t.html);
  const current = fs.readFileSync(htmlPath, "utf8");

  let next;
  if (current.includes(START) && current.includes(END)) {
    next = current.replace(new RegExp(`^[ \\t]*${START}[\\s\\S]*?${END}`, "m"), block);
  } else {
    next = current.replace(/\n([ \t]*<\/main>)/, `\n\n${block}\n$1`);
  }

  if (next !== current) {
    if (checkOnly) {
      console.error(`${t.html}: noscript 施設一覧が最新ではありません。node tools/build-public-services-noscript.mjs を実行してください。`);
      process.exit(1);
    }
    fs.writeFileSync(htmlPath, next, "utf8");
    changed++;
  }
}

if (checkOnly) {
  console.log(`公的施設マップ noscript 静的一覧: 4自治体・全${totalFacilities}施設 一致しています OK`);
} else {
  console.log(`公的施設マップ noscript 静的一覧を更新しました（4自治体・全${totalFacilities}施設・変更${changed}ファイル）。`);
}
