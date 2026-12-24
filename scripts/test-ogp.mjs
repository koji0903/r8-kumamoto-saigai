// SNSやLINEに貼られたときの見え方を守る。
//
// 貼られた瞬間に読まれるのはタイトルと画像だけなので、
//   ・指しているファイルが実際にあること（404だと画像なしで貼られる）
//   ・1200x630 であること（比が違うと切られて文字が消える）
//   ・宣言している幅・高さが実物と合っていること
//   ・ページごとに違う画像を持たせたページが、共通画像に戻っていないこと
// を見る。画像は python3 tools/build-ogp-images.py で作る。
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";

const root = new URL("..", import.meta.url);
const read = file => fs.readFileSync(new URL(file, root), "utf8");
const pages = fs.readdirSync(root).filter(file => file.endsWith(".html") && !file.startsWith("google"));
const SITE = "https://www.yokatainet.jp";

// PNGのヘッダから実際の縦横を読む（宣言値を信じない）
const pngSize = file => {
  const head = fs.readFileSync(new URL(file, root)).subarray(0, 33);
  assert.equal(head.subarray(1, 4).toString(), "PNG", `${file}: PNGではありません`);
  return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
};

const REQUIRED = ["og:type", "og:locale", "og:site_name", "og:title", "og:description", "og:url",
  "og:image", "og:image:secure_url", "og:image:type", "og:image:width", "og:image:height", "og:image:alt"];

const used = new Map();
for (const page of pages) {
  const html = read(page);
  for (const property of REQUIRED) {
    assert.match(html, new RegExp(`property="${property}" content="[^"]+"`), `${page}: ${property} がありません`);
  }
  for (const name of ["twitter:card", "twitter:title", "twitter:description", "twitter:image"]) {
    assert.match(html, new RegExp(`name="${name}" content="[^"]+"`), `${page}: ${name} がありません`);
  }
  assert.match(html, /name="twitter:card" content="summary_large_image"/, `${page}: 大きなカードで出す指定が必要です`);

  const image = html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.ok(image.startsWith(`${SITE}/`), `${page}: og:image は絶対URLである必要があります（${image}）`);
  const file = image.slice(SITE.length + 1);
  assert.ok(fs.existsSync(new URL(file, root)), `${page}: og:image のファイルがありません（${file}）`);

  // 実物の寸法と、宣言している寸法が合っていること
  const { width, height } = pngSize(file);
  assert.equal(width, 1200, `${file}: 幅が${width}pxです（1200pxにしてください）`);
  assert.equal(height, 630, `${file}: 高さが${height}pxです（630pxにしてください）`);
  const declaredWidth = html.match(/property="og:image:width" content="(\d+)"/)[1];
  const declaredHeight = html.match(/property="og:image:height" content="(\d+)"/)[1];
  assert.equal(Number(declaredWidth), width, `${page}: 宣言した幅と実物が違います`);
  assert.equal(Number(declaredHeight), height, `${page}: 宣言した高さと実物が違います`);

  // twitter:image と og:image が食い違わないこと
  assert.equal(html.match(/name="twitter:image" content="([^"]+)"/)[1], image, `${page}: twitter:image が og:image と違います`);
  // canonical と og:url が食い違わないこと
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical) assert.equal(html.match(/property="og:url" content="([^"]+)"/)[1], canonical, `${page}: og:url と canonical が違います`);

  // 構造化データは、検索結果で使われる現在の仕様と画面上の内容に合わせる。
  const jsonLdText = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(jsonLdText, `${page}: JSON-LD がありません`);
  const jsonLd = JSON.parse(jsonLdText);
  const graph = jsonLd["@graph"] || [];
  const organization = graph.find(item => item["@type"] === "Organization");
  const website = graph.find(item => item["@type"] === "WebSite");
  const webpage = graph.find(item => item["@type"] === "WebPage");
  assert.equal(organization?.legalName, "一般社団法人よか隊ネット熊本", `${page}: Organization.legalName がありません`);
  assert.equal(organization?.logo?.width, 1538, `${page}: 組織ロゴの実寸幅がありません`);
  assert.equal(organization?.logo?.height, 737, `${page}: 組織ロゴの実寸高さがありません`);
  assert.equal(organization?.address?.addressCountry, "JP", `${page}: 所在国がありません`);
  assert.equal(organization?.telephone, undefined, `${page}: 非公開の団体電話番号を構造化データへ載せないでください`);
  assert.equal(organization?.email, undefined, `${page}: 非公開の団体メールアドレスを構造化データへ載せないでください`);
  assert.equal(organization?.contactPoint, undefined, `${page}: 非公開の直接連絡先を構造化データへ載せないでください`);
  assert.equal(website?.name, "よか隊ネット熊本", `${page}: WebSite.name が推奨サイト名ではありません`);
  assert.ok(website?.alternateName, `${page}: WebSite.alternateName がありません`);
  assert.equal(website?.potentialAction, undefined, `${page}: 廃止済みのサイトリンク検索ボックス用 SearchAction が残っています`);
  assert.equal(webpage?.url, canonical, `${page}: WebPage.url と canonical が一致しません`);
  assert.equal(webpage?.author?.["@id"], `${SITE}/#organization`, `${page}: WebPage.author が運営団体を参照していません`);
  assert.match(webpage?.datePublished || "", /^\d{4}-\d{2}-\d{2}$/, `${page}: datePublished が正しい日付ではありません`);
  assert.match(webpage?.dateModified || "", /^\d{4}-\d{2}-\d{2}$/, `${page}: dateModified が正しい日付ではありません`);
  assert.ok(webpage.datePublished <= webpage.dateModified, `${page}: datePublished が dateModified より後です`);
  assert.equal(webpage?.primaryImageOfPage?.url, image, `${page}: primaryImageOfPage と OGP画像が一致しません`);
  assert.equal(webpage?.primaryImageOfPage?.width, 1200, `${page}: primaryImageOfPage.width が不正です`);
  assert.equal(webpage?.primaryImageOfPage?.height, 630, `${page}: primaryImageOfPage.height が不正です`);
  if (page !== "index.html") {
    const breadcrumb = graph.find(item => item["@type"] === "BreadcrumbList");
    assert.equal(breadcrumb?.["@id"], webpage?.breadcrumb?.["@id"], `${page}: WebPage とパンくず構造化データが関連付いていません`);
  }

  const visibleText = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
  for (const faqPage of graph.filter(item => item["@type"] === "FAQPage")) {
    for (const question of faqPage.mainEntity || []) {
      assert.ok(visibleText.includes(question.name), `${page}: 画面にない質問をFAQ構造化データへ載せています`);
      assert.ok(visibleText.includes(question.acceptedAnswer?.text || ""), `${page}: 画面にない回答をFAQ構造化データへ載せています`);
    }
  }

  used.set(page, file);
}

// サブディレクトリにある公開アーカイブ目録も、検索対象ページとして同水準を保つ。
const archivePage = "official-articles/index.html";
const archiveHtml = read(archivePage);
const archiveCanonical = `${SITE}/official-articles/`;
assert.match(archiveHtml, /name="robots" content="index,follow,max-image-preview:large"/, `${archivePage}: index指定がありません`);
assert.ok(archiveHtml.includes(`rel="canonical" href="${archiveCanonical}"`), `${archivePage}: canonical がありません`);
assert.ok(archiveHtml.includes(`property="og:url" content="${archiveCanonical}"`), `${archivePage}: og:url がcanonicalと一致しません`);
assert.ok(archiveHtml.includes(`property="og:image" content="${SITE}/assets/ogp/ogp-official-articles.png"`), `${archivePage}: 専用OGP画像がありません`);
assert.deepEqual(pngSize("assets/ogp/ogp-official-articles.png"), { width: 1200, height: 630 }, "公式記事アーカイブのOGP画像は1200x630にしてください");
const archiveJsonLd = JSON.parse(archiveHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] || "{}");
const archiveCollection = archiveJsonLd["@graph"]?.find(item => item["@type"] === "CollectionPage");
assert.equal(archiveCollection?.url, archiveCanonical, `${archivePage}: CollectionPage.url がcanonicalと一致しません`);
assert.equal(archiveCollection?.primaryImageOfPage?.url, `${SITE}/assets/ogp/ogp-official-articles.png`, `${archivePage}: CollectionPageの画像がOGPと一致しません`);

// ---- ページ専用の画像 --------------------------------------------------------
// 力を入れたページが共通画像に戻ると、貼られたときに中身が伝わらない。
const builder = read("tools/build-seo.mjs");
const generator = read("tools/build-ogp-images.py");
assert.ok(generator.includes('file="official-articles/index.html"'), "OGP生成器に公式記事アーカイブがありません");
const DEDICATED = [...pages];
for (const page of DEDICATED) {
  const file = used.get(page);
  assert.ok(file, `${page} が見つかりません`);
  assert.ok(!["ogp-disaster.png", "ogp-organization.png"].includes(file),
    `${page}: 共通画像（${file}）ではなく専用の画像を割り当ててください`);
  assert.match(builder, new RegExp(`"${page}",\\s*"/${file.replace(".", "\\.")}"`), `tools/build-seo.mjs に ${page} の割り当てがありません`);
}
// 専用画像は使い回さない（別のページが同じ絵だと区別が付かない）
const dedicatedFiles = DEDICATED.map(page => used.get(page));
assert.equal(new Set(dedicatedFiles).size, dedicatedFiles.length, "専用画像が複数のページで使われています");
const dedicatedHashes = dedicatedFiles.map(file => crypto.createHash("sha256").update(fs.readFileSync(new URL(file, root))).digest("hex"));
assert.equal(new Set(dedicatedHashes).size, dedicatedHashes.length, "ファイル名が異なっても画像内容が同一の専用OGPがあります");

// 生成器の一覧と、実際の割り当てが揃っていること（作り忘れ・消し忘れを防ぐ）
for (const page of DEDICATED) {
  if (page === "uto-waste.html") continue; // これだけ手作りの画像
  assert.ok(generator.includes(`file="${page}"`), `tools/build-ogp-images.py に ${page} がありません`);
  const baseName = path.basename(used.get(page));
  assert.ok(generator.includes(`out="${baseName}"`), `tools/build-ogp-images.py の出力名が ${baseName} と一致しません`);
}

const shared = [...used.values()].filter(file => ["ogp-disaster.png", "ogp-organization.png"].includes(file)).length;
assert.equal(shared, 0, "共通OGP画像を使っているページがあります");
const sitemap = read("sitemap.xml");
assert.equal(sitemap.includes("<changefreq>"), false, "Googleが無視するchangefreqをサイトマップへ出力しています");
assert.equal(sitemap.includes("<priority>"), false, "Googleが無視するpriorityをサイトマップへ出力しています");
assert.match(sitemap, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/, "サイトマップに正確なlastmodがありません");
console.log(`SEO/OGP: ${pages.length}ページ / 専用画像${new Set(dedicatedFiles).size}枚 / 公開・更新日 / サイト名 / canonical / FAQ可視性 / sitemap OK`);
