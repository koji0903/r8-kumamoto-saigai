#!/usr/bin/env node
/**
 * 全ページに「絵で分かる」図を静的に差し込む。
 *   node tools/build-visual-guide.mjs          # 生成・更新
 *   node tools/build-visual-guide.mjs --check  # 差分検査
 * ヒーローの絵の設定: sources/visual-guide.json ／ 数値の図の設定: tools/lib/visual-guide-figures.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { VERSION, heroFigure, renderers } from "./lib/visual-guide.mjs";
import { buildFigures } from "./lib/visual-guide-figures.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const check = process.argv.includes("--check");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const json = (file) => JSON.parse(read(file));

const { heroes } = json("sources/visual-guide.json");
const figures = buildFigures({ json, read });

const START = (id) => `<!-- VISUAL_GUIDE_START ${id} -->`;
const END = "<!-- VISUAL_GUIDE_END -->";
const block = (id, html) => `\n${START(id)}\n${html}\n${END}`;
const strip = (html) => html.replace(/\n<!-- VISUAL_GUIDE_START [\w-]+ -->\n[\s\S]*?\n<!-- VISUAL_GUIDE_END -->/g, "");

// h1 に続く説明文（lead）の直後を返す。lead が無ければ、連続する最後の p の直後。
function heroPosition(html, file) {
  const h1 = html.indexOf("</h1>");
  if (h1 < 0) throw new Error(`${file}: h1 がありません`);
  let position = h1 + 5;
  const next = /^(?:\s|<!--[\s\S]*?-->)*<p\b([^>]*)>[\s\S]*?<\/p>/;
  let result = position;
  for (let match = next.exec(html.slice(position)); match; match = next.exec(html.slice(position))) {
    position += match[0].length;
    result = position;
    if (/class="[^"]*lead/.test(match[1])) break;
  }
  return result;
}

function apply(file, source) {
  let html = strip(source);
  const hero = heroes[file];
  if (!hero) throw new Error(`${file}: sources/visual-guide.json に設定がありません`);

  if (hero.items) {
    const at = heroPosition(html, file);
    html = html.slice(0, at) + block("hero", heroFigure(hero)) + html.slice(at);
  }
  for (const { id, type, anchor, place = "after", first: takeFirst = false, ...options } of figures[file] ?? []) {
    const first = html.indexOf(anchor);
    if (first < 0) throw new Error(`${file}: 図「${id}」を置く目印が見つかりません: ${anchor}`);
    if (!takeFirst && html.indexOf(anchor, first + 1) >= 0) throw new Error(`${file}: 図「${id}」の目印が複数あります: ${anchor}`);
    // before のときは、目印の前の改行・字下げより手前に置く（取り除くと元のHTMLに戻る）。
    const at = place === "after" ? first + anchor.length : html.slice(0, first).trimEnd().length;
    const figure = block(id, renderers[type]({ id, ...options }));
    html = html.slice(0, at) + figure + html.slice(at);
  }

  html = html.replace(/\n?<link rel="stylesheet" href="visual-guide\.css[^>]*>/g, "").replace(/\n?<script src="visual-guide\.js[^>]*><\/script>/g, "");
  const links = `\n<link rel="stylesheet" href="visual-guide.css?v=${VERSION}">\n<script src="visual-guide.js?v=${VERSION}" data-theme="${hero.theme}" defer></script>`;
  const sheet = [...html.matchAll(/<link rel="stylesheet" href="org-site\.css[^>]*>/g)].at(-1);
  if (!sheet) throw new Error(`${file}: org-site.css の読み込みがありません`);
  const at = sheet.index + sheet[0].length;
  return html.slice(0, at) + links + html.slice(at);
}

const pages = fs.readdirSync(root).filter((file) => file.endsWith(".html") && !/^google[\w]+\.html$/.test(file)).sort();
// 設定の誤りで一部のページだけ書き換わることがないよう、全ページを組み立ててから書き出す。
const changed = pages.map((file) => ({ file, source: read(file) })).map(({ file, source }) => ({ file, source, next: apply(file, source) })).filter(({ source, next }) => next !== source);
if (!check) for (const { file, next } of changed) fs.writeFileSync(path.join(root, file), next);
const stale = check ? changed.map(({ file }) => file) : [];
for (const file of Object.keys(figures)) if (!pages.includes(file)) throw new Error(`図の設定にあるページがありません: ${file}`);
if (stale.length) {
  console.error(`「絵で分かる」図が古くなっています（node tools/build-visual-guide.mjs を実行）:\n${stale.join("\n")}`);
  process.exit(1);
}
console.log(`「絵で分かる」図：${pages.length}ページ・数値の図 ${Object.values(figures).flat().length} 点は最新です。`);
