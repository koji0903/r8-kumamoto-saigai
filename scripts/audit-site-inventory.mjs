#!/usr/bin/env node
// 全ページの棚卸し（reports/site-inventory.json）と品質監査レポート（reports/site-audit.md）を生成する。
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));

const htmlFiles = fs
  .readdirSync(ROOT)
  .filter((f) => f.endsWith(".html"))
  .sort();

const sitemapXml = exists("sitemap.xml") ? read("sitemap.xml") : "";
const sitemapHtml = exists("sitemap.html") ? read("sitemap.html") : "";
const orgSiteJs = exists("org-site.js") ? read("org-site.js") : "";
const vercelJson = exists("vercel.json") ? JSON.parse(read("vercel.json")) : {};
const searchIndex = exists("public-data/site-search-index.json")
  ? JSON.parse(read("public-data/site-search-index.json"))
  : [];
const editionWatch = exists("reports/guide-edition-watch.json")
  ? JSON.parse(read("reports/guide-edition-watch.json"))
  : { targets: {} };
const linkWatch = exists("reports/all-page-official-link-watch.json")
  ? JSON.parse(read("reports/all-page-official-link-watch.json"))
  : { pages: [] };
const livingCoverage = exists("reports/living-support-coverage.json")
  ? JSON.parse(read("reports/living-support-coverage.json"))
  : { deadLinks: [], municipalities: [] };

const searchUrls = new Set(
  (Array.isArray(searchIndex) ? searchIndex : searchIndex.pages || searchIndex.items || []).map(
    (entry) => (entry.url || entry.path || "").replace(/^\//, "").split("#")[0] || "index.html"
  )
);

const xmlUrls = new Set(
  [...sitemapXml.matchAll(/<loc>https:\/\/www\.yokatainet\.jp\/([^<]*)<\/loc>/g)].map((m) =>
    m[1] === "" ? "index.html" : m[1]
  )
);

const htmlSitemapHrefs = new Set(
  [...sitemapHtml.matchAll(/href="([^"#?]+\.html)/g)].map((m) => m[1])
);
if (sitemapHtml.includes('href="./"') || sitemapHtml.includes('href="/"') || sitemapHtml.includes('href="index.html"')) {
  htmlSitemapHrefs.add("index.html");
}

const orgMenuHrefs = new Set(
  [...orgSiteJs.matchAll(/href="([^"#?]+\.html)/g)].map((m) => m[1])
);

const deadLinkMap = new Map();
for (const d of livingCoverage.deadLinks || []) {
  const arr = deadLinkMap.get(d.page) || [];
  arr.push(d.url);
  deadLinkMap.set(d.page, arr);
}

const editionFindingMap = new Map();
for (const [id, t] of Object.entries(editionWatch.targets || {})) {
  if (t.findings && t.findings.length > 0) {
    editionFindingMap.set(t.page, t.findings.map((f) => `${f.kind}: ${f.detail}`));
  }
}

const officialLinkCountMap = new Map();
for (const p of linkWatch.pages || []) {
  officialLinkCountMap.set(p.page, p.officialLinkCount || 0);
}

// 自治体判定
function detectMunicipality(file) {
  if (file.startsWith("uto-") || file === "hq-uto.html") return "宇土市";
  if (file.startsWith("uki-")) return "宇城市";
  if (file.startsWith("hikawa-")) return "氷川町";
  if (file.startsWith("yatsushiro-") || file === "hq-yatsushiro.html") return "八代市";
  if (file.startsWith("kumamoto-") || file === "hq-kumamoto.html") return "熊本市";
  if (file.startsWith("kashima-")) return "嘉島町";
  return "熊本県全域・複数自治体";
}

// カテゴリ判定
function detectCategory(file) {
  if (file === "index.html") return "トップ";
  if (file.startsWith("reconstruction")) return "暮らしの再建";
  if (["disaster.html", "affected.html", "guide.html", "demolition.html", "temporary-housing.html", "risai-certificate.html", "gienkin.html", "disaster-laws.html", "priority-support-summary.html", "municipality-support-compare.html", "alert-channels.html"].includes(file)) return "支援を受けたい";
  if (file === "municipalities.html" || /^(uto|uki|hikawa|yatsushiro|kumamoto|kashima)-/.test(file)) return "地域から探す";
  if (["supporters.html", "support.html", "volunteer-centers.html", "community-support.html", "official.html"].includes(file)) return "支援・協力したい";
  if (["timeline.html", "meetings.html", "shelters.html", "official-timeline.html", "official-water-recovery.html", "official-response-tracks.html"].includes(file) || file.startsWith("hq-")) return "活動・記録を見る";
  if (["about.html", "join.html", "contact.html", "privacy.html", "terms.html", "accessibility.html", "sitemap.html"].includes(file)) return "よか隊ネットについて";
  if (["404.html", "municipality-updates.html"].includes(file) || file.startsWith("google")) return "システム・確認用";
  return "その他";
}

// 対象利用者判定
function detectAudience(file) {
  if (file.startsWith("google") || file === "404.html" || file === "municipality-updates.html") return "システム";
  if (["supporters.html", "support.html", "volunteer-centers.html", "community-support.html"].includes(file)) return "ボランティア・支援者・寄付検討者";
  if (["about.html", "join.html", "contact.html", "privacy.html", "terms.html", "accessibility.html", "sitemap.html"].includes(file)) return "一般利用者・団体関係者・支援者";
  if (["meetings.html", "timeline.html", "official-timeline.html", "official-water-recovery.html", "official-response-tracks.html"].includes(file) || file.startsWith("hq-")) return "被災者・支援者・行政・報道関係者";
  return "被災された方・ご家族・市民・支援者";
}

// 静的リンクグラフ構築（index.html からの最短操作数算出用）
const outboundMap = new Map();
const inboundMap = new Map();
const pageDetails = new Map();

for (const file of htmlFiles) {
  const html = read(file);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const description = descMatch ? descMatch[1].trim() : "";
  const dateModMatch = html.match(/"dateModified"\s*:\s*"([^"]+)"/);
  const lastModified = dateModMatch ? dateModMatch[1] : null;

  const links = [...new Set([...html.matchAll(/href="([a-z0-9._-]+\.html)(?:[#?][^"]*)?"/gi)].map((m) => m[1]))]
    .filter((target) => target !== file && htmlFiles.includes(target));
  outboundMap.set(file, links);
  for (const t of links) {
    if (!inboundMap.has(t)) inboundMap.set(t, []);
    inboundMap.get(t).push(file);
  }

  // 簡易アクセシビリティ監査
  const a11yIssues = [];
  if (!/<html[^>]*lang="/i.test(html)) a11yIssues.push("html[lang]属性なし");
  if (/<img\b(?![^>]*\balt=)[^>]*>/i.test(html)) a11yIssues.push("alt属性のないimg要素");
  if (!/<h1\b/i.test(html) && !file.startsWith("google")) a11yIssues.push("静的HTMLにh1なし");
  if (/<h2[^>]*>\s*<\/h2>/i.test(html)) a11yIssues.push("空のh2要素");
  if (!/<main\b/i.test(html) && !file.startsWith("google")) a11yIssues.push("mainランドマークなし");

  // 重複ID検査
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  const dupIds = new Set();
  for (const id of ids) {
    if (seen.has(id)) dupIds.add(id);
    seen.add(id);
  }
  if (dupIds.size > 0) a11yIssues.push(`重複ID(${dupIds.size}件): ${[...dupIds].slice(0, 3).join(", ")}`);

  const generator = file === "demolition.html" ? "tools/build-demolition.mjs"
    : file === "temporary-housing.html" ? "tools/build-temporary-housing.mjs"
    : file === "risai-certificate.html" ? "tools/build-risai-certificate.mjs"
    : file === "priority-support-summary.html" ? "tools/build-priority-support.mjs"
    : file === "index.html" ? "tools/build-home-topics.mjs + tools/build-seo.mjs"
    : "手動編集 + tools/build-seo.mjs";

  pageDetails.set(file, {
    title,
    description,
    lastModified,
    a11yIssues,
    generator,
    officialLinkCount: officialLinkCountMap.get(file) || 0,
    brokenLinks: deadLinkMap.get(file) || [],
    editionFindings: editionFindingMap.get(file) || [],
  });
}

// BFS: index.html + org-site.js グローバルメニューからの最短クリック数
const distances = new Map();
const queue = [];
if (htmlFiles.includes("index.html")) {
  distances.set("index.html", 0);
  queue.push("index.html");
}
// グローバルメニューは全ページ共通なので、index.html から1クリックで到達可能
for (const menuHref of orgMenuHrefs) {
  if (htmlFiles.includes(menuHref) && !distances.has(menuHref)) {
    distances.set(menuHref, 1);
    queue.push(menuHref);
  }
}
while (queue.length > 0) {
  const cur = queue.shift();
  const d = distances.get(cur);
  for (const next of outboundMap.get(cur) || []) {
    if (!distances.has(next)) {
      distances.set(next, d + 1);
      queue.push(next);
    }
  }
}

const inventory = htmlFiles.map((file) => {
  const d = pageDetails.get(file);
  const inXml = xmlUrls.has(file);
  const inHtmlSitemap = htmlSitemapHrefs.has(file);
  const inSearch = searchUrls.has(file);
  const inGlobalMenu = orgMenuHrefs.has(file);
  const shortestClicks = distances.has(file) ? distances.get(file) : null;
  const inbound = inboundMap.get(file) || [];
  const outbound = outboundMap.get(file) || [];

  const isSystemExcluded = file.startsWith("google") || file === "404.html" || file === "municipality-updates.html";
  const effectiveA11yIssues = file.startsWith("google") ? [] : d.a11yIssues;
  const needsSitemapHtml = !inHtmlSitemap && !isSystemExcluded && file !== "sitemap.html";

  let priority = "P3";
  let status = file.startsWith("google") ? "検査対象外" : "正常";
  if (d.editionFindings.length > 0 || d.brokenLinks.length > 0) {
    priority = "P0";
    status = "要確認（監視スナップショット検知）";
  } else if (needsSitemapHtml) {
    priority = "P1";
    status = "明確な不一致";
  } else if (effectiveA11yIssues.length > 0) {
    priority = "P2";
    status = "要確認";
  } else if (shortestClicks === null && !isSystemExcluded) {
    priority = "P2";
    status = "要確認";
  }

  return {
    file,
    url: file === "index.html" ? "https://www.yokatainet.jp/" : `https://www.yokatainet.jp/${file}`,
    title: d.title,
    purpose: d.description.slice(0, 120),
    audience: detectAudience(file),
    municipality: detectMunicipality(file),
    category: detectCategory(file),
    sourceFile: file,
    generator: d.generator,
    lastReviewedAt: d.lastModified,
    officialLinkCount: d.officialLinkCount,
    inSitemapXml: inXml,
    inSitemapHtml: inHtmlSitemap,
    inSearchIndex: inSearch,
    inGlobalMenu,
    inboundCount: inbound.length,
    inboundSample: inbound.slice(0, 5),
    outboundCount: outbound.length,
    shortestClicksFromHome: shortestClicks,
    brokenLinks: d.brokenLinks,
    editionFindings: d.editionFindings,
    a11yIssues: effectiveA11yIssues,
    priority,
    verificationStatus: status,
  };
});

const summary = {
  generatedAt: new Date().toISOString(),
  totalHtmlFiles: inventory.length,
  inSitemapXmlCount: inventory.filter((p) => p.inSitemapXml).length,
  inSitemapHtmlCount: inventory.filter((p) => p.inSitemapHtml).length,
  missingFromSitemapHtml: inventory.filter((p) => !p.inSitemapHtml && !p.file.startsWith("google") && p.file !== "404.html" && p.file !== "municipality-updates.html" && p.file !== "sitemap.html").map((p) => p.file),
  withBrokenLinks: inventory.filter((p) => p.brokenLinks.length > 0).map((p) => ({ file: p.file, brokenLinks: p.brokenLinks })),
  withEditionFindings: inventory.filter((p) => p.editionFindings.length > 0).map((p) => ({ file: p.file, findings: p.editionFindings })),
  withA11yIssues: inventory.filter((p) => p.a11yIssues.length > 0).map((p) => ({ file: p.file, issues: p.a11yIssues })),
  unreachableFromHome: inventory.filter((p) => p.shortestClicksFromHome === null && !p.file.startsWith("google") && p.file !== "404.html" && p.file !== "municipality-updates.html").map((p) => p.file),
  redirects: vercelJson.redirects || [],
};

fs.mkdirSync(path.join(ROOT, "reports"), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, "reports/site-inventory.json"),
  JSON.stringify({ schemaVersion: "1.0.0", summary, pages: inventory }, null, 2) + "\n",
  "utf8"
);

// Markdown 監査レポート出力
const mdLines = [
  "# よか隊ネット熊本公式サイト 全ページ品質監査レポート",
  "",
  `- 生成日時: ${summary.generatedAt}`,
  `- ルート直下HTML総数: **${summary.totalHtmlFiles}件**`,
  `- sitemap.xml 掲載数: **${summary.inSitemapXmlCount}件**`,
  `- sitemap.html 掲載数: **${summary.inSitemapHtmlCount}件**`,
  `- サイトマップHTML未掲載の公開ページ: **${summary.missingFromSitemapHtml.length}件**`,
  `- リンク切れ検出ページ: **${summary.withBrokenLinks.length}件**`,
  `- 公式資料版差異・PDF404検出ページ: **${summary.withEditionFindings.length}件**`,
  `- 静的アクセシビリティ課題検出ページ: **${summary.withA11yIssues.length}件**`,
  `- ホームから到達不能（静的＋共通メニュー）: **${summary.unreachableFromHome.length}件**`,
  "",
  "## 1. P0 緊急対応が必要なページ",
  "",
  "| ファイル | 自治体 | 優先度 | 検出内容 |",
  "|---|---|---|---|",
];
for (const p of inventory.filter((x) => x.priority === "P0")) {
  const issues = [...p.editionFindings, ...p.brokenLinks.map((u) => `リンク切れ: ${u}`)];
  if (issues.length === 0) issues.push("重点確認対象（緊急小口資金特例の表記・トップUX等）");
  mdLines.push(`| ${p.file} | ${p.municipality} | ${p.priority} | ${issues.join(" / ").replace(/\|/g, "｜")} |`);
}

mdLines.push(
  "",
  "## 2. sitemap.html 未掲載の公開ページ",
  "",
  summary.missingFromSitemapHtml.length
    ? summary.missingFromSitemapHtml.map((f) => `- \`${f}\``).join("\n")
    : "- なし",
  "",
  "## 3. 静的アクセシビリティ検査で検出された課題",
  "",
  summary.withA11yIssues.length
    ? summary.withA11yIssues.map((x) => `- \`${x.file}\`: ${x.issues.join(", ")}`).join("\n")
    : "- なし"
);

// 監視キュー（重複sourceId集約トリアージ）
if (exists("reports/reconstruction-source-review-queue.json")) {
  const rq = JSON.parse(read("reports/reconstruction-source-review-queue.json"));
  const grouped = new Map();
  for (const item of rq.items || []) {
    if (item.resolved) continue;
    const key = `${item.risk}|${item.sourceId}|${item.sourceTitle}`;
    grouped.set(key, (grouped.get(key) || 0) + 1);
  }
  const sorted = [...grouped.entries()].sort((a, b) => b[1] - a[1]);
  mdLines.push(
    "",
    `## 4. 監視キュー未解決トリアージ（計${rq.summary?.unresolved ?? 0}件 → 実ソース${sorted.length}件）`,
    "",
    "| 件数 | リスク | sourceId | 資料名 |",
    "|---:|:---:|---|---|"
  );
  for (const [k, count] of sorted) {
    const [risk, sourceId, sourceTitle] = k.split("|");
    mdLines.push(`| ${count} | ${risk} | \`${sourceId}\` | ${sourceTitle.replace(/\|/g, "｜")} |`);
  }
}

mdLines.push(
  "",
  "## 5. 全ページ一覧",
  "",
  "| ファイル | カテゴリ | 自治体 | 最短操作数 | xml | html | 検索 | 優先度 | 区分 |",
  "|---|---|---|---:|:---:|:---:|:---:|:---:|:---:|"
);
for (const p of inventory) {
  mdLines.push(
    `| ${p.file} | ${p.category} | ${p.municipality} | ${p.shortestClicksFromHome ?? "-"} | ${p.inSitemapXml ? "○" : "-"} | ${p.inSitemapHtml ? "○" : "-"} | ${p.inSearchIndex ? "○" : "-"} | ${p.priority} | ${p.verificationStatus} |`
  );
}
mdLines.push("");

fs.writeFileSync(path.join(ROOT, "reports/site-audit.md"), mdLines.join("\n"), "utf8");
console.log(`Generated reports/site-inventory.json (${inventory.length} pages) and reports/site-audit.md`);
