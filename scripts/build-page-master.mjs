#!/usr/bin/env node
// reports/site-inventory.json をもとに config/pages.json（ページマスタ）を生成・更新する。
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const invPath = path.join(ROOT, "reports/site-inventory.json");
if (!fs.existsSync(invPath)) {
  console.error("reports/site-inventory.json が見つかりません。先に node scripts/audit-site-inventory.mjs を実行してください。");
  process.exit(1);
}
const inv = JSON.parse(fs.readFileSync(invPath, "utf8"));

const pages = inv.pages.map((p, index) => {
  const pageId = p.file === "index.html" ? "home" : p.file.replace(/\.html$/, "").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const shortTitle = p.title.split("｜")[0].trim() || p.file;
  const parentPage = p.file === "index.html" ? null
    : p.category === "地域から探す" && p.file !== "municipalities.html" ? "municipalities.html"
    : p.category === "暮らしの再建" && p.file !== "reconstruction.html" ? "reconstruction.html"
    : p.category === "支援を受けたい" && p.file !== "disaster.html" ? "disaster.html"
    : p.category === "よか隊ネットについて" && p.file !== "about.html" ? "about.html"
    : "index.html";

  return {
    pageId,
    url: p.file === "index.html" ? "/" : `/${p.file}`,
    file: p.file,
    title: p.title,
    shortTitle,
    description: p.purpose,
    category: p.category,
    municipality: p.municipality,
    audience: p.audience,
    parentPage,
    navigationOrder: index + 1,
    sourceFiles: [p.file],
    generator: p.generator,
    lastReviewedAt: p.lastReviewedAt,
    status: p.file.startsWith("google") ? "verification"
      : p.file === "404.html" ? "system"
      : p.file === "municipality-updates.html" ? "redirect"
      : p.verificationStatus === "要確認" ? "needs-review" : "published"
  };
});

fs.writeFileSync(
  path.join(ROOT, "config/pages.json"),
  JSON.stringify({ schemaVersion: "1.0.0", generatedAt: new Date().toISOString(), totalPages: pages.length, pages }, null, 2) + "\n",
  "utf8"
);
console.log(`Generated config/pages.json (${pages.length} pages)`);
