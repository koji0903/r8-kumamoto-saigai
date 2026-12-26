// 5市町「暮らしの支援」ガイドの、折りたたみカードと並び順の検査。
// - 地震の支援が先頭、検索がカードより前にある
// - 期限と受付終了が、折りたたんだ中だけに書かれていない
import assert from "node:assert/strict";
import fs from "node:fs";

const pages = { "kumamoto-living-support.html": 106, "uto-support.html": 72, "uki-living-support.html": 57, "yatsushiro-living-support.html": 49, "hikawa-living-support.html": 48 };
const text = html => html.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "");
// 期限ではない「○月○日まで」（子どもの年齢の区切りなど）
const NOT_DEADLINE = /18歳|高校生|小学校入学前|12歳|納期限延長|まで利用できます/;

for (const [page, count] of Object.entries(pages)) {
  const html = fs.readFileSync(page, "utf8");
  const sections = [...html.matchAll(/<section class="uto-sup-section" id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(sections[0], "sec-disaster", `${page}: 地震の支援を先頭にしてください`);
  assert.ok(html.indexOf('id="utoSupSearch"') < html.indexOf('id="sec-disaster"'), `${page}: 検索欄をカードより前に置いてください`);
  assert.match(html, /NEAR_DEADLINES_START municipality=/, `${page}: 期限が近い手続きの欄がありません`);
  assert.match(html, /living-support-cards\.js\?v=/, `${page}: 折りたたみ用のJSがありません`);
  const cards = html.match(/<article class="uto-card"[\s\S]*?<\/article>/g) ?? [];
  assert.equal(cards.length, count, `${page}: カード件数`);
  for (const card of cards) {
    const title = text(card.match(/<h3>([\s\S]*?)<\/h3>/)[1]);
    const parts = card.split('<details class="uto-card-more">');
    assert.equal(parts.length, 2, `${page}「${title}」: 折りたたみは1つにしてください`);
    const [outside, inside] = parts.map(part => text(part.replace(/<span class="card-hash-tag">[^<]*<\/span>/g, "")));
    if (/受付終了|受付は終了|受付を終了/.test(inside)) assert.match(outside, /終了/, `${page}「${title}」: 受付終了を折りたたみの外にも書いてください`);
    for (const sentence of inside.split(/[。\n]/)) {
      if (NOT_DEADLINE.test(sentence)) continue;
      assert.doesNotMatch(sentence, /\d+月(?:\d+日|末)[^。]{0,12}(?:まで|必着|締切|申請期限)/, `${page}「${title}」: 期限が折りたたみの中にあります`);
    }
  }
}
console.log("暮らしの支援カード: 5ページ・332枚 / 地震の支援が先頭 / 期限と受付終了は折りたたみの外 OK");
