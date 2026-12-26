#!/usr/bin/env node
// 版・基準日つきの公式資料が新しい版に差し替わっていないかを監視する。
//
// 既存の監視では気づけなかった壊れ方が2つある。
//   1. 八代市・熊本市：版が上がるとPDFのファイル名が変わり、旧PDFは削除される。
//      リンク切れ監視では「404が1件」としか出ず、版が上がったことに気づけない。
//   2. 宇城市：URLは変わらないまま中身と公式ページのラベルだけが差し替わる。
//      リンク切れにならないので、どの監視にも引っかからない。
//   3. 宇土市：資料が別の記事へ引っ越し、旧ページは中身だけ消えて200を返し続ける。
//      ここでは引用先のPDFが404になることで気づける。
// そこで、ガイドページが名乗っている版・基準日（pageClaim）と、
// 公式ページのリンク文字列に出ている版・基準日（sourceClaim）の両方を見る。
//
// 使い方:
//   node scripts/monitor-guide-editions.mjs           レポートを更新して結果を表示
//   node scripts/monitor-guide-editions.mjs --check    新たなずれがあれば終了コード1
//   node scripts/monitor-guide-editions.mjs --dry-run  レポートを書き込まない

import fs from "node:fs";
import path from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const CONFIG_PATH = path.join(ROOT, "sources/guide-edition-watch.json");
const REPORT_PATH = path.join(ROOT, "reports/guide-edition-watch.json");

const args = process.argv.slice(2);
const unknown = args.filter(a => !["--check", "--dry-run", "--json"].includes(a) && !a.startsWith("--findings="));
if (unknown.length) {
  console.error(`不明な引数です: ${unknown.join(", ")}`);
  process.exit(2);
}
const checkMode = args.includes("--check");
const dryRun = args.includes("--dry-run");
const jsonMode = args.includes("--json");

const USER_AGENT = "YokataiNet-GuideEditionMonitor/1.0 (+https://www.yokatainet.jp/)";
const TIMEOUT_MS = Number(process.env.EDITION_WATCH_TIMEOUT_MS || 30000);
const RETRIES = Number(process.env.EDITION_WATCH_RETRIES || 3);
const sleep = ms => new Promise(r => setTimeout(r, ms));

const jstNow = () => {
  const p = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  }).formatToParts(new Date()).reduce((all, part) => ({ ...all, [part.type]: part.value }), {});
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}+09:00`;
};

const decodeEntities = text => text
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&quot;/g, '"')
  .replace(/&#(\d+);/g, (_, c) => String.fromCharCode(Number(c)))
  .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));

// 自治体サイトは短時間の連続アクセスを拒否することがあるため、間隔を空けて再試行する
const request = async (url, method = "GET") => {
  let last = { ok: false, status: 0, body: "", length: null, error: "" };
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method, redirect: "follow", signal: controller.signal,
        headers: { "user-agent": USER_AGENT }
      });
      const length = Number(res.headers.get("content-length")) || null;
      const body = method === "GET" && res.ok ? await res.text() : "";
      if (method !== "GET") await res.body?.cancel();
      last = { ok: res.ok, status: res.status, body, length, error: "" };
    } catch (error) {
      last = { ok: false, status: 0, body: "", length: null, error: String(error?.message || error) };
    } finally {
      clearTimeout(timer);
    }
    if (last.ok || last.status === 404 || last.status === 410) return last;
    if (attempt < RETRIES) await sleep(attempt * 2000);
  }
  return last;
};

// 公式ページのリンク文字列（PDFのラベル等）だけを集める。
// 本文全体だと無関係な日付を拾うため、aタグの中身に絞る。
const linkLabels = html => {
  const cleaned = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  return [...cleaned.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]
    .map(m => decodeEntities(m[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim())
    .filter(Boolean);
};

// 公式ページの本文テキスト。宇土市のように、版・基準日をリンク名ではなく
// 本文の注記（「掲載内容は令和8年9月24日現在の情報です」）で示す自治体のために使う。
const bodyText = html => decodeEntities(
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
).replace(/\s+/g, " ").trim();

// 版・基準日らしき表記を拾って、ずれたときの手がかりに出す。
const EDITION_HINT = /(?:第[0-9０-９]+版|令和[0-9０-９]+年[0-9０-９]+月[0-9０-９]+日(?:現在|時点)|R[0-9]+\.[0-9]+\.[0-9]+(?:時点|現在))/g;

// sourceClaim をどこと突き合わせるか。既定はリンク文字列。
const claimHaystack = (target, html) => {
  if (target.sourceClaimScope === "body") {
    const text = bodyText(html);
    return { found: text.includes(target.sourceClaim), hints: [...new Set(text.match(EDITION_HINT) || [])].slice(0, 4) };
  }
  const labels = linkLabels(html);
  return {
    found: labels.some(label => label.includes(target.sourceClaim)),
    hints: labels.filter(label => /版|時点|現在/.test(label)).slice(0, 4),
    labels
  };
};

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
const previous = fs.existsSync(REPORT_PATH) ? JSON.parse(fs.readFileSync(REPORT_PATH, "utf8")) : { targets: {} };

const results = {};
for (const target of config.targets) {
  const findings = [];
  const pagePath = path.join(ROOT, target.page);
  const pageHtml = fs.existsSync(pagePath) ? fs.readFileSync(pagePath, "utf8") : "";
  const pageText = pageHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

  // 1) ガイドページが設定どおりの版・基準日を名乗っているか
  if (!pageText.includes(target.pageClaim)) {
    findings.push({ kind: "page-claim-missing", detail: `${target.page} に「${target.pageClaim}」の記載がありません` });
  }

  // 2) 引用している資料そのものが生きているか（版が上がると旧PDFは消えることが多い）
  const doc = await request(target.documentUrl, "HEAD");
  if (!doc.ok) {
    findings.push({
      kind: doc.status === 404 || doc.status === 410 ? "document-gone" : "document-unavailable",
      detail: `[${doc.status}] ${target.documentUrl}`
    });
  }

  // 3) 公式ページのラベルに、まだ同じ版・基準日が出ているか
  //    URLが変わらないまま差し替えられる自治体は、ここでしか気づけない
  let labels = [];
  let sourceStatus = null;
  if (target.sourceClaim) {
    const src = await request(target.sourceUrl);
    sourceStatus = src.status;
    if (!src.ok) {
      findings.push({ kind: "source-unavailable", detail: `[${src.status}] ${target.sourceUrl}` });
    } else {
      const claim = claimHaystack(target, src.body);
      labels = claim.labels ?? [];
      if (!claim.found) {
        const where = target.sourceClaimScope === "body" ? "公式ページの本文" : "公式ページのリンク名";
        findings.push({
          kind: "edition-bumped",
          detail: `${where}に「${target.sourceClaim}」が見当たりません。公式に出ている版・基準日: ${claim.hints.join(" / ") || "（該当なし）"}`
        });
      }
    }
  }

  // 4) 資料の中身が差し替わっていないか（サイズの変化で見る。ダウンロードはしない）
  const prevLength = previous.targets?.[target.id]?.documentLength ?? null;
  if (doc.ok && prevLength && doc.length && prevLength !== doc.length) {
    findings.push({ kind: "document-replaced", detail: `資料のサイズが ${prevLength} → ${doc.length} に変わりました` });
  }

  results[target.id] = {
    municipality: target.municipality,
    document: target.document,
    page: target.page,
    pageClaim: target.pageClaim,
    sourceClaim: target.sourceClaim ?? null,
    sourceUrl: target.sourceUrl,
    documentUrl: target.documentUrl,
    documentStatus: doc.status,
    documentLength: doc.length ?? prevLength ?? null,
    sourceStatus,
    checkedAt: jstNow(),
    findings
  };
}

const all = Object.entries(results).flatMap(([id, r]) => r.findings.map(f => ({ id, ...r, ...f })));
const previousKeys = new Set(
  Object.entries(previous.targets ?? {}).flatMap(([id, r]) => (r.findings ?? []).map(f => `${id}:${f.kind}`))
);
const fresh = all.filter(f => !previousKeys.has(`${f.id}:${f.kind}`));

const report = {
  schemaVersion: "1.0.0",
  generatedAt: jstNow(),
  summary: { targetCount: config.targets.length, findingCount: all.length, newFindingCount: fresh.length },
  targets: results
};

if (jsonMode) console.log(JSON.stringify(report, null, 2));
if (!dryRun) {
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
}

if (!jsonMode) {
  console.log(`公式資料の版 ${config.targets.length}件を確認 / 指摘 ${all.length}件（新規 ${fresh.length}件）`);
  for (const f of all) {
    console.log(`- [${f.kind}] ${f.municipality}「${f.document}」（${f.page}）`);
    console.log(`    ${f.detail}`);
  }
  if (fresh.some(f => f.kind === "edition-bumped" || f.kind === "document-gone")) {
    console.log("::warning::公式資料の版が上がっている可能性があります。ページの版表記と引用ページ番号を確認してください。");
  }
}

// 検出結果を、資料と指摘の種類ごとに1件のIssueへまとめる（scripts/sync-monitor-issues.mjs が読む）
const findingsPath = args.find(arg => arg.startsWith("--findings="))?.slice("--findings=".length);
if (findingsPath) {
  fs.writeFileSync(findingsPath, `${JSON.stringify([
    // 取得できなかった資料は判定不能。新しいIssueは作らず、開いているIssueも閉じない
    ...all.filter(f => f.kind.endsWith("-unavailable")).flatMap(f => ["edition-bumped", "document-gone"].map(kind => ({
      key: `edition:${f.id}:${kind}`, state: "open", existingOnly: true
    }))),
    ...all.filter(f => !f.kind.endsWith("-unavailable")).map(f => ({
    // サイズの変化は次の監視では出なくなるので、自動では閉じない別の目印にする
    key: `${f.kind === "document-replaced" ? "edition-replaced" : "edition"}:${f.id}:${f.kind}`, state: "open", once: f.kind !== "document-replaced",
    title: `【要ガイド更新】${f.municipality}「${f.document}」の版が変わった可能性（${f.kind}）`,
    body: `- ガイド：\`${f.page}\`\n- 公式の掲載ページ：${f.sourceUrl}\n- 引用している資料：${f.documentUrl}\n- 内容：${f.detail}\n\n対応手順\n1. 新しい版を開き、金額・期限・制度構成をガイドと照合する\n2. 資料の該当ページへのリンクを張り直す（版が変わるとページ番号もずれます）\n3. ページの版表記と \`sources/guide-edition-watch.json\` を更新し、\`npm run preflight\` を通す\n\n指摘がなくなると、次の監視でこのIssueを自動で閉じます（資料のサイズだけが変わった場合は、照合後に手で閉じてください）。`
  }))], null, 2)}\n`);
}

if (checkMode && fresh.length) process.exit(1);
