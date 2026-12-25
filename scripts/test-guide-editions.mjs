// 版・基準日つき公式資料の監視設定と、ガイドページの版表記が噛み合っているかを検査する（通信なし）。
// 公式が版を上げたのにページが古いままだった、という見落としを繰り返さないための歯止め。
import assert from "node:assert/strict";
import fs from "node:fs";

const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const exists = file => fs.existsSync(new URL(`../${file}`, import.meta.url));

assert.ok(exists("sources/guide-edition-watch.json"), "sources/guide-edition-watch.json がありません");
assert.ok(exists("scripts/monitor-guide-editions.mjs"), "scripts/monitor-guide-editions.mjs がありません");

const config = JSON.parse(read("sources/guide-edition-watch.json"));
assert.ok(Array.isArray(config.targets) && config.targets.length >= 4,
  `版を追う対象が${config.targets?.length ?? 0}件しかありません`);

const ids = new Set();
for (const target of config.targets) {
  const where = target.id || "(id未設定)";
  for (const key of ["id", "municipality", "document", "page", "sourceUrl", "documentUrl", "pageClaim"]) {
    assert.ok(target[key], `${where}: ${key} がありません`);
  }
  assert.ok(!ids.has(target.id), `id が重複しています: ${target.id}`);
  ids.add(target.id);

  assert.ok(exists(target.page), `${where}: ${target.page} が存在しません`);
  for (const url of [target.sourceUrl, target.documentUrl]) {
    assert.match(url, /^https:\/\//, `${where}: ${url} はhttpsのURLである必要があります`);
  }

  // 設定の pageClaim が、実際にそのページに書かれていること。
  // 版を上げたのに設定だけ直す（またはその逆）を防ぐ。
  const text = read(target.page).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.ok(text.includes(target.pageClaim),
    `${where}: ${target.page} に版・基準日の表記「${target.pageClaim}」がありません`);

  // sourceClaim は公式ページのラベルと突き合わせる値。追えない対象では null を明示させる。
  assert.ok(target.sourceClaim === null || typeof target.sourceClaim === "string",
    `${where}: sourceClaim は文字列か、追えない場合は null にしてください`);
  if (target.sourceClaim === null) {
    assert.ok(target.note, `${where}: sourceClaim を null にする場合は理由を note に書いてください`);
  }

  // 既定はリンク文字列との突き合わせ。本文注記で基準日を示す自治体だけ body にする。
  if (target.sourceClaimScope !== undefined) {
    assert.ok(["link", "body"].includes(target.sourceClaimScope),
      `${where}: sourceClaimScope は "link" か "body" にしてください`);
    assert.ok(target.sourceClaim, `${where}: sourceClaimScope を指定する場合は sourceClaim も必要です`);
  }
}

// 資料のページを指すリンク（#page=）が、資料PDFではなく掲載元の案内ページを指していないこと。
// HTMLページに #page= を付けても該当ページは開かず、版を上げたときの張り直し漏れにも気づけない。
for (const target of config.targets) {
  const html = read(target.page);
  const articleBases = new Set([target.sourceUrl, target.sourceUrl.replace(/index\.html$/, "")]);
  const stale = [...html.matchAll(/href="([^"#]+)#page=\d+"/g)].map(m => m[1]).filter(base => articleBases.has(base));
  assert.equal(stale.length, 0, `${target.id}: ${target.page} に案内ページへの #page= リンクが${stale.length}件あります（資料PDF ${target.documentUrl} を指してください）`);
}

// 版を追うべき主要ガイドが設定から漏れていないこと
for (const page of ["yatsushiro-support.html", "uki-support.html", "kumamoto-support.html", "uto-handbook.html"]) {
  assert.ok(config.targets.some(target => target.page === page), `${page} が版の監視対象に入っていません`);
}

// 監視スクリプトが、見落としの原因になった2つの壊れ方を扱っていること
const monitor = read("scripts/monitor-guide-editions.mjs");
for (const kind of ["edition-bumped", "document-gone", "document-replaced", "page-claim-missing"]) {
  assert.ok(monitor.includes(kind), `監視スクリプトに ${kind} の判定がありません`);
}
assert.ok(monitor.includes("--check"), "監視スクリプトに --check がありません");
assert.ok(monitor.includes("sourceClaimScope"), "監視スクリプトが sourceClaimScope（本文との突き合わせ）に対応していません");
for (const forbidden of ["--force", "push --force"]) {
  assert.ok(!monitor.includes(forbidden), `監視スクリプトに ${forbidden} を入れないでください`);
}

console.log(`公式資料の版の監視: 対象${config.targets.length}件・ページ表記との整合・判定種別 OK`);
