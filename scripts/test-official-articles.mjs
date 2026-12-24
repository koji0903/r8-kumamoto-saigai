import assert from "node:assert/strict";
import fs from "node:fs";

const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const exists = file => fs.existsSync(new URL(`../${file}`, import.meta.url));

const ARCHIVE_INDEX_PATH = "sources/official/articles/archive-index.json";
const ARTICLES_INDEX_HTML = "official-articles/index.html";
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const assertNoTrailingWhitespace = (content, file) => {
  assert.equal(content.includes("\r"), false, `${file} にCR改行があります`);
  const line = content.split("\n").findIndex(value => /[\t ]+$/.test(value));
  assert.equal(line, -1, `${file}:${line + 1} に行末空白があります`);
};

assert.ok(exists(ARCHIVE_INDEX_PATH), `${ARCHIVE_INDEX_PATH} が存在しません`);
assert.ok(exists(ARTICLES_INDEX_HTML), `${ARTICLES_INDEX_HTML} が存在しません`);
assertNoTrailingWhitespace(read(ARTICLES_INDEX_HTML), ARTICLES_INDEX_HTML);

const archiveIndex = JSON.parse(read(ARCHIVE_INDEX_PATH));
const urls = Object.keys(archiveIndex);
assert.ok(urls.length >= 10, `アーカイブ記事は最低10件以上必要です（現在: ${urls.length}件）`);
const archiveHub = read(ARTICLES_INDEX_HTML);
assert.match(archiveHub, /<link rel="canonical" href="https:\/\/www\.yokatainet\.jp\/official-articles\/">/, "アーカイブ目録のcanonicalがありません");
assert.match(archiveHub, /<meta name="robots" content="index,follow,max-image-preview:large">/, "アーカイブ目録を検索対象として明示してください");
assert.match(archiveHub, /<meta property="og:image" content="https:\/\/www\.yokatainet\.jp\/assets\/ogp\/ogp-official-articles\.png">/, "アーカイブ目録の専用OGP画像がありません");
assert.match(archiveHub, /"@type":"CollectionPage"/, "アーカイブ目録のCollectionPage構造化データがありません");

let checkedCount = 0;
for (const [url, item] of Object.entries(archiveIndex)) {
  assert.ok(item.id, `記事アイテムに id がありません: ${url}`);
  assert.ok(item.title, `記事アイテムに title がありません: ${item.id}`);
  assert.ok(item.municipality, `記事アイテムに municipality がありません: ${item.id}`);
  assert.ok(item.htmlPath, `記事アイテムに htmlPath がありません: ${item.id}`);
  assert.ok(exists(item.htmlPath), `アーカイブHTML ${item.htmlPath} が存在しません`);

  const articleDataPath = `sources/official/articles/${item.id}.json`;
  assert.ok(exists(articleDataPath), `アーカイブデータ ${articleDataPath} が存在しません`);
  const articleData = JSON.parse(read(articleDataPath));
  assert.equal(url, articleData.url, `${item.id}: 目録と保存データの公式元URLが一致しません`);
  assert.equal(item.title, articleData.title, `${item.id}: 目録と保存データのタイトルが一致しません`);
  assert.equal(item.municipality, articleData.municipality, `${item.id}: 目録と保存データの自治体が一致しません`);
  assert.equal(item.date, articleData.date, `${item.id}: 目録と保存データの日付が一致しません`);

  const html = read(item.htmlPath);
  assertNoTrailingWhitespace(html, item.htmlPath);
  assert.ok(html.includes(escapeHtml(item.title)), `${item.htmlPath} にタイトルが含まれていません`);
  assert.ok(html.includes(escapeHtml(url)), `${item.htmlPath} に自治体公式元URL（${url}）が含まれていません`);
  assert.match(html, /<meta name="robots" content="noindex,follow,max-image-preview:large">/, `${item.htmlPath}: 自治体原文アーカイブは検索結果へ重複掲載させません`);
  assert.ok(html.includes(`<link rel="canonical" href="${escapeHtml(url)}">`), `${item.htmlPath}: canonical が自治体公式元URLと一致しません`);
  assert.ok(archiveHub.includes(`${item.id}.html`), `${item.htmlPath}: アーカイブ目録から到達できません`);

  // SEO品質検査: title長（70文字未満）、h1タグ唯一、imgのalt属性
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  assert.ok(titleMatch, `${item.htmlPath}: titleタグがありません`);
  const pageTitle = titleMatch[1].trim();
  assert.ok(pageTitle.length < 70, `${item.htmlPath}: titleが70文字以上です（${pageTitle.length}文字）: ${pageTitle}`);

  const h1Count = (html.match(/<h1\b/gi) || []).length;
  assert.equal(h1Count, 1, `${item.htmlPath}: h1タグは1個にしてください（現在: ${h1Count}個）`);

  const imgMatches = html.match(/<img[^>]*>/gi) || [];
  for (const img of imgMatches) {
    const altMatch = img.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const altVal = altMatch ? (altMatch[1] || altMatch[2] || altMatch[3] || "").trim() : "";
    assert.ok(altVal.length > 0, `${item.htmlPath}: imgに空でないalt属性がありません: ${img}`);
  }

  checkedCount++;
}

console.log(`自治体公式記事アーカイブ検査: 全${checkedCount}件のHTML・元URLリンク・目録・SEO品質（タイトル長/単一h1/画像alt） OK`);
