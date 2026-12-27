import assert from "node:assert/strict";
import fs from "node:fs";
import { buildFigures } from "../tools/lib/visual-guide-figures.mjs";
import { VERSION } from "../tools/lib/visual-guide.mjs";

const read = (file) => fs.readFileSync(file, "utf8");
const json = (file) => JSON.parse(read(file));
const { heroes } = json("sources/visual-guide.json");
const sprite = read("assets/icons/pictograms.svg");
const icons = new Set([...sprite.matchAll(/<symbol id="([^"]+)"/g)].map((match) => match[1]));
const pages = fs.readdirSync(".").filter((file) => file.endsWith(".html") && !file.startsWith("google"));
const withoutFigures = (html) => html.replace(/<!-- VISUAL_GUIDE_START [\s\S]*?<!-- VISUAL_GUIDE_END -->/g, "");

// 全ページに見出しの絵の部品が入り、主題の絵が決まっている。
for (const page of pages) {
  const html = read(page);
  assert.ok(heroes[page], `${page}: sources/visual-guide.json に設定がありません`);
  assert.ok(html.includes(`visual-guide.css?v=${VERSION}`) && html.includes(`visual-guide.js?v=${VERSION}`), `${page}: 部品の読み込みがありません`);
  for (const [, icon] of html.matchAll(/pictograms\.svg\?v=[\w-]+#([\w-]+)/g)) assert.ok(icons.has(icon), `${page}: 絵 ${icon} がありません`);
  assert.ok(icons.has(heroes[page].theme), `${page}: 主題の絵 ${heroes[page].theme} がありません`);
}
for (const [, icon] of read("visual-guide.js").matchAll(/\/, '([\w-]+)'\]/g)) assert.ok(icons.has(icon), `visual-guide.js: 絵 ${icon} がありません`);

// 図の数字は、本文か元データに根拠がある。本文だけが直されて図が古いまま残ることを防ぐ。
const figures = buildFigures({ json, read });
let checked = 0;
for (const [page, list] of Object.entries(figures)) {
  for (const figure of list) {
    if (!figure.facts) {
      assert.ok(["period", "housing-progress", "evacuees"].includes(figure.id), `${page}: 図 ${figure.id} に根拠（facts）がありません`);
      continue;
    }
    const plain = withoutFigures(read(figure.factsIn ?? page));
    for (const fact of figure.facts) assert.ok(plain.includes(fact), `${page}: 図 ${figure.id} の根拠「${fact}」が本文に見つかりません。本文が変わったときは、図も直してください`);
    checked += 1;
  }
}

// 数字を棒の長さだけで伝えない（必ず文字でも出す）。
for (const page of Object.keys(figures)) {
  for (const [, body] of read(page).matchAll(/<ul class="vg-bars"[^>]*>([\s\S]*?)<\/ul>/g)) {
    for (const row of body.split("</li>").filter((item) => item.includes("<li"))) assert.match(row, /vg-bars__value">[^<]+</, `${page}: 数字のない棒があります`);
  }
}
console.log(`「絵で分かる」図：${pages.length}ページ・根拠を確かめた図 ${checked} 点。`);
