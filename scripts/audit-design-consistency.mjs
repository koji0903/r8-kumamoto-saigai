#!/usr/bin/env node
// 全公開ページを実ブラウザ（Chrome）で開き、「ページごとに少しずつ違う」見た目の崩れを点検する。
//
//   npm run audit:design                    … ルート直下の公開ページ × 4幅
//   npm run audit:design -- uki-support.html … 指定ページだけ（レポートは保存しない）
//
// 見るもの
//   - 端の余白：本文の文字・カードが、画面端から --site-gutter（〜600px:16px、601px〜:20px、
//     広い画面では1180pxの本文枠）より内側にあるか。ヘッダー・パンくずと左端がそろわない原因になる。
//   - 切れた文字：文字が枠・画面の外へはみ出して読めなくなっていないか（横スクロールする表などは除く）。
//   - 地色と同色の文字：単色の背景に対してコントラスト比が3未満の文字（グラデーション・画像の上は除く）。
//
// 横スクロールとエラーは npm run audit:mobile が見る。Chrome が必要なので preflight には含めない。
// 結果は reports/design-consistency-audit.json に保存する。
import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { openBrowser, sleep } from "./headless-browser.mjs";

const ROOT = process.cwd();
const WIDTHS = [320, 375, 768, 1280];
const CONTENT = 1180;
const SETTLE_MS = 350;

const requested = process.argv.slice(2).filter(arg => arg.endsWith(".html"));
const pages = (requested.length ? requested : readdirSync(ROOT).filter(name => name.endsWith(".html")))
  .filter(name => !/^google[0-9a-f]+\.html$/.test(name))
  .sort();

const MEASURE = `(() => {
  const vw = document.documentElement.clientWidth;
  const main = document.querySelector('main');
  if (!main) return null;
  const transparent = c => !c || c === 'transparent' || /rgba\\([^)]*,\\s*0\\)$/.test(c);
  const desc = el => { const id = el.id ? '#' + el.id : ''; const cls = typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''; return el.tagName.toLowerCase() + id + cls; };
  const where = el => { const out = []; for (let n = el; n && n !== main && out.length < 3; n = n.parentElement) out.unshift(desc(n)); return out.join(' > '); };
  // 表示されていない・意図して画面外に置いた（引き出しパネル等）・読み上げ専用のもの
  const hidden = el => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0 || n.hidden) return true;
      if (s.position === 'fixed') return true;
      if (s.position === 'absolute' && (/inset\\((50|100)%\\)/.test(s.clipPath) || s.clip === 'rect(0px, 0px, 0px, 0px)' || (parseFloat(s.width) <= 1 && parseFloat(s.height) <= 1))) return true;
    }
    return !!el.closest('svg,script,style,noscript,.leaflet-container,[aria-hidden="true"],.sr-only,.visually-hidden,details:not([open]) > :not(summary)');
  };
  const inScroller = el => { for (let n = el; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 1) return true; } return false; };

  const lines = [];
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: t => t.nodeValue.trim().length > 1 ? 1 : 2 });
  let t;
  while ((t = walker.nextNode())) {
    const el = t.parentElement;
    if (!el || hidden(el)) continue;
    const range = document.createRange(); range.selectNodeContents(t);
    for (const rc of range.getClientRects()) if (rc.width >= 2 && rc.height >= 6) lines.push({ el, t, rc });
  }

  // 端の余白（横スクロールする箱の中は除く）
  const edges = [];
  for (const { el, rc } of lines) if (!inScroller(el)) edges.push({ el, l: rc.left, r: rc.right });
  for (const el of main.querySelectorAll('*')) {
    const rc = el.getBoundingClientRect();
    if (rc.width < 40 || rc.height < 20 || rc.width >= vw - 1) continue;
    const s = getComputedStyle(el);
    const visible = !transparent(s.backgroundColor) || s.backgroundImage !== 'none' || ['Left', 'Right'].some(k => parseFloat(s['border' + k + 'Width']) > 0 && !transparent(s['border' + k + 'Color']));
    if (!visible || hidden(el) || inScroller(el.parentElement)) continue;
    edges.push({ el, l: rc.left, r: rc.right });
  }
  const minLeft = edges.length ? Math.min(...edges.map(x => x.l)) : null;
  const minRight = edges.length ? Math.min(...edges.map(x => vw - x.r)) : null;
  const nearest = side => edges.filter(x => side === 'left' ? x.l <= minLeft + 0.5 : vw - x.r <= minRight + 0.5).slice(0, 2).map(x => where(x.el));

  // 切れた文字：overflow で切り取る祖先・画面の外へ出ている
  const clipped = []; const seen = new Set();
  for (const { el, t, rc } of lines) {
    if (inScroller(el)) continue;
    let by = null, over = 0;
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (/(hidden|clip)/.test(s.overflowX) || n === document.body) {
        const r = n.getBoundingClientRect();
        const L = n === document.body ? 0 : r.left + (parseFloat(s.borderLeftWidth) || 0), R = n === document.body ? vw : r.right - (parseFloat(s.borderRightWidth) || 0);
        if (rc.right > R + 1.5 || rc.left < L - 1.5) { by = n === document.body ? 'viewport' : desc(n); over = Math.round(Math.max(rc.right - R, L - rc.left)); }
        break;
      }
    }
    if (!by || over < 3) continue;
    // text-overflow: ellipsis で意図して省略しているものは除く
    if (getComputedStyle(el).textOverflow === 'ellipsis') continue;
    const key = where(el) + by;
    if (seen.has(key)) continue;
    seen.add(key);
    clipped.push({ element: where(el), by, over, text: t.nodeValue.trim().replace(/\\s+/g, ' ').slice(0, 30) });
  }

  // 地色と同色の文字（単色の背景だけを見る）
  const parse = c => { const m = c && c.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const solidBackground = el => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage && s.backgroundImage !== 'none') return null;
      const c = parse(s.backgroundColor);
      if (c && c.a > 0) { layers.push(c); if (c.a >= .95) break; }
    }
    return layers.reduceRight((base, c) => blend(c, base), { r: 255, g: 255, b: 255, a: 1 });
  };
  const lowContrast = []; const seenContrast = new Set();
  for (const { el, t } of lines) {
    if (el.closest('button:disabled,[aria-disabled="true"]')) continue;
    const s = getComputedStyle(el);
    const fg = parse(s.color); if (!fg) continue;
    let opacity = 1; for (let n = el; n; n = n.parentElement) opacity *= parseFloat(getComputedStyle(n).opacity);
    fg.a *= opacity;
    const bg = solidBackground(el); if (!bg) continue;
    const value = ratio(blend(fg, bg), bg);
    if (value >= 3) continue;
    const key = where(el);
    if (seenContrast.has(key)) continue;
    seenContrast.add(key);
    lowContrast.push({ element: key, ratio: Math.round(value * 100) / 100, color: s.color, text: t.nodeValue.trim().replace(/\\s+/g, ' ').slice(0, 30) });
  }
  return { vw, minLeft: minLeft == null ? null : Math.round(minLeft), minRight: minRight == null ? null : Math.round(minRight), leftAt: nearest('left'), rightAt: nearest('right'), clipped: clipped.slice(0, 8), lowContrast: lowContrast.slice(0, 8) };
})()`;

let browser;
try {
  browser = await openBrowser({ root: ROOT });
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
const { origin } = browser;
const expectedGutter = width => width <= 600 ? 16 : Math.max(20, Math.floor((width - CONTENT) / 2));

const results = [];
const startedAt = new Date();
for (const [index, page] of pages.entries()) {
  const entry = { page, widths: [] };
  for (const width of WIDTHS) {
    await browser.setViewport(width);
    await browser.loadPage(`${origin}/${page}`);
    await sleep(SETTLE_MS);
    // スクロール連動の表示アニメーションは止めて、最終的な見た目で測る
    await browser.evaluate(`document.querySelectorAll('.site-reveal,.motion-reveal,.motion-item,.site-stagger-item').forEach(el=>{el.style.opacity='1';el.style.transform='none';el.style.transition='none'});true`);
    const measured = await browser.evaluate(MEASURE, 30000);
    if (!measured) continue;
    const gutter = expectedGutter(width);
    const tightEdges = [];
    if (measured.minLeft != null && measured.minLeft < gutter - 1) tightEdges.push({ side: "左", px: measured.minLeft, at: measured.leftAt });
    if (measured.minRight != null && measured.minRight < gutter - 1) tightEdges.push({ side: "右", px: measured.minRight, at: measured.rightAt });
    if (tightEdges.length || measured.clipped.length || measured.lowContrast.length) {
      entry.widths.push({ width, expectedGutter: gutter, tightEdges, clipped: measured.clipped, lowContrast: measured.lowContrast });
    }
  }
  results.push(entry);
  const flags = entry.widths.flatMap(w => [w.tightEdges.length ? `余白${w.width}` : "", w.clipped.length ? `切れ${w.width}` : "", w.lowContrast.length ? `色${w.width}` : ""]).filter(Boolean);
  console.log(`${String(index + 1).padStart(3)}/${pages.length} ${page}${flags.length ? "  ⚠ " + flags.join("・") : "  OK"}`);
}
await browser.close();

const problems = results.filter(result => result.widths.length);
const count = key => problems.filter(result => result.widths.some(w => w[key].length)).length;
const report = {
  schemaVersion: "1.0.0",
  generatedAt: startedAt.toISOString(),
  widths: WIDTHS,
  gutter: { mobile: 16, tablet: 20, content: CONTENT },
  summary: { pageCount: results.length, tightEdgePageCount: count("tightEdges"), clippedPageCount: count("clipped"), lowContrastPageCount: count("lowContrast") },
  problems
};
if (!requested.length) writeFileSync(path.join(ROOT, "reports/design-consistency-audit.json"), JSON.stringify(report, null, 2) + "\n");
console.log(`\n${results.length}ページ × ${WIDTHS.length}幅：端の余白不足 ${report.summary.tightEdgePageCount}ページ / 切れた文字 ${report.summary.clippedPageCount}ページ / 地色と同色の文字 ${report.summary.lowContrastPageCount}ページ`);
for (const problem of problems) {
  console.log(`\n■ ${problem.page}`);
  for (const w of problem.widths) {
    for (const edge of w.tightEdges) console.log(`  ${w.width}px ${edge.side}端 ${edge.px}px（基準 ${w.expectedGutter}px）: ${edge.at.join(" / ")}`);
    for (const item of w.clipped) console.log(`  ${w.width}px 切れ +${item.over}px ${item.element}（${item.by}）「${item.text}」`);
    for (const item of w.lowContrast) console.log(`  ${w.width}px 色 ${item.ratio}:1 ${item.element} ${item.color}「${item.text}」`);
  }
}
