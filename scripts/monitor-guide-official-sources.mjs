#!/usr/bin/env node

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { classifyStatus, diffKeyLines } from "./monitor-signals.mjs";

const ROOT = new URL("..", import.meta.url).pathname;
const CONFIG_PATH = path.join(ROOT, "sources/guide-official-watch.json");
const REPORT_PATH = path.join(ROOT, "reports/guide-official-watch.json");

const checkMode = process.argv.includes("--check");
// 検出結果を、対象ごとに1件のIssueへまとめるための一覧（scripts/sync-monitor-issues.mjs が読む）
const findingsPath = process.argv.find((arg) => arg.startsWith("--findings="))?.slice("--findings=".length);
const CONCURRENCY = Math.max(1, Number(process.env.GUIDE_WATCH_CONCURRENCY || 2));
const TIMEOUT_MS = 15000;

const IMPORTANT_LINE_RE =
  /(期限|受付|期間|時間|閉鎖|終了|延長|変更|仮置場|窓口|土曜|日曜|祝日|開庁|休業|様式|証明書|原本|予約|自費|公費|契約|相談|撤去|解体|応急|修理|仮設|募集|令和[0-9０-９]+年|202[6-9]年)/;
const UPDATED_DATE_RE =
  /(?:更新日|最終更新|公開日)?[：:\s]*(?:202[6-9]年[0-9]{1,2}月[0-9]{1,2}日|令和[0-9]+年[0-9]{1,2}月[0-9]{1,2}日)\s*(?:更新|現在)?/;

const decodeEntities = (text) =>
  text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));

const extractSignals = (html) => {
  // ナビゲーション・スクリプト・スタイルを除去して本文ノイズを減らす
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, "\n")
    .replace(/<style[\s\S]*?<\/style>/gi, "\n")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "\n")
    .replace(/<(?:nav|header|footer)[\s\S]*?<\/(?:nav|header|footer)>/gi, "\n");

  const text = decodeEntities(cleaned.replace(/<[^>]+>/g, "\n"));
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 4 && line.length <= 300);

  const updatedMatch = lines.find((line) => /更新|現在/.test(line) && UPDATED_DATE_RE.test(line));
  const updatedLabel = updatedMatch ? updatedMatch.match(UPDATED_DATE_RE)?.[0]?.trim() || updatedMatch : null;

  const keyLines = [];
  const seen = new Set();
  for (const line of lines) {
    if (!IMPORTANT_LINE_RE.test(line)) continue;
    // 共通ナビゲーション語句・翻訳リンクを除外
    if (/^(メニュー|本文へ|Foreign Language|検索|ホーム|トップページ)/.test(line)) continue;
    if (seen.has(line)) continue;
    seen.add(line);
    keyLines.push(line);
    if (keyLines.length >= 120) break;
  }

  const payload = JSON.stringify({ updatedLabel, keyLines });
  const fingerprint = crypto.createHash("sha256").update(payload).digest("hex").slice(0, 16);
  return { updatedLabel, keyLines, fingerprint };
};

const fetchTarget = async (target) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(target.url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; YokataiNetKumamoto-OfficialMonitor/1.0; +https://www.yokatainet.jp/)",
        "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "ja,en;q=0.5"
      }
    });
    if (!res.ok) {
      return { ok: false, status: res.status, reason: `HTTP ${res.status}` };
    }
    const html = await res.text();
    const signals = extractSignals(html);
    if (target.review) {
      // 受付場所などが見出しの次の行に分かれる自治体にも対応する。
      const lines = decodeEntities(html.replace(/<(script|style|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
        .replace(/<[^>]+>/g, '\n')).split(/\n/).map(line => line.trim()).filter(Boolean);
      signals.keyLines = lines.flatMap((line, i) => {
        if (!IMPORTANT_LINE_RE.test(line)) return [];
        const context = /受付場所|申請場所|受付窓口|予約方法|受付期間|申請期間|受付期限|申込期限|契約期限|申請期限/.test(line)
          ? lines.slice(i, i + 3).join(' ') : line;
        return [context.slice(0, 500)];
      });
    }
    if (signals.keyLines.length === 0) {
      return { ok: false, status: res.status, reason: "本文の重要行を抽出できませんでした" };
    }
    return { ok: true, status: res.status, ...signals };
  } catch (err) {
    return { ok: false, status: 0, reason: err?.message || "fetch error" };
  } finally {
    clearTimeout(timer);
  }
};

const runPool = async (items, worker, limit) => {
  const results = new Array(items.length);
  let nextIndex = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (nextIndex < items.length) {
      const i = nextIndex++;
      results[i] = await worker(items[i], i);
    }
  });
  await Promise.all(runners);
  return results;
};

if (process.argv.includes('--demolition-review')) {
  const { reviewDemolition } = await import('./review-demolition.mjs');
  const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'sources/demolition-data.json'), 'utf8'));
  const urls = [...new Set(data.municipalities.flatMap(m =>
    Object.values(m.procedures).map(p => p.url || m.officialUrl)))];
  const results = await runPool(urls.map(url => ({url, review:true})), fetchTarget, CONCURRENCY);
  const review = reviewDemolition(data, new Map(urls.map((url, i) => [url, results[i]])));
  fs.writeFileSync(1, JSON.stringify(review, null, 2) + '\n');

  process.exit(0);
}
const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
const prevReport = fs.existsSync(REPORT_PATH)
  ? JSON.parse(fs.readFileSync(REPORT_PATH, "utf8"))
  : { targets: {} };

const fetched = await runPool(config.targets, fetchTarget, CONCURRENCY);
const nowIso = new Date().toISOString();

const nextTargets = {};
const changed = [];
const gone = [];
const unavailable = [];
const resolved = [];
const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

for (let i = 0; i < config.targets.length; i++) {
  const target = config.targets[i];
  const result = fetched[i];
  // 監視先のURLを直したときは、別のページと比べないよう最初から記録し直す
  const stored = prevReport.targets?.[target.id];
  const prev = stored?.url === target.url ? stored : undefined;
  const base = { municipality: target.municipality, title: target.title, url: target.url, guidePages: target.guidePages };
  // openFinding: まだ人が確かめていない検出。変更は sources/guide-official-watch.json の reviewedAt、
  // ページ消失はページの再表示かURLの修正で解決とみなす
  let openFinding = stored?.openFinding || null;
  const resolve = (reason) => { resolved.push({ id: target.id, ...base, reason }); openFinding = null; };
  if (openFinding?.type === "gone" && !prev) resolve(`監視先のURLを ${target.url} に直しました`);
  if (openFinding?.type === "changed" && target.reviewedAt && target.reviewedAt >= openFinding.detectedOn) resolve(`${target.reviewedAt} に公式ページとガイドを照合しました`);

  if (!result.ok) {
    if (classifyStatus(result.status) === "gone") {
      const isNew = openFinding?.type !== "gone";
      if (isNew) openFinding = { type: "gone", detectedOn: today };
      gone.push({ id: target.id, ...base, reason: result.reason, isNew, detectedOn: openFinding.detectedOn });
      nextTargets[target.id] = { ...(prev || base), ...base, status: "gone", lastAttemptAt: nowIso, lastAttemptStatus: result.reason, openFinding };
      continue;
    }
    unavailable.push({ id: target.id, municipality: target.municipality, url: target.url, reason: result.reason });
    // 403・429・5xx・通信不能は判定できないので、前回のスナップショットを維持し、変更扱いしない
    nextTargets[target.id] = {
      ...(prev || { ...base, status: "unavailable" }), ...base,
      lastAttemptAt: nowIso, lastAttemptStatus: result.reason,
      ...(openFinding ? { openFinding } : { openFinding: undefined })
    };
    continue;
  }

  if (openFinding?.type === "gone") resolve("ページが再び表示されました");
  if (prev?.keyLines) {
    const { added, removed } = diffKeyLines(prev.keyLines, result.keyLines);
    if (added.length || removed.length) {
      openFinding = { type: "changed", detectedOn: today };
      changed.push({
        id: target.id, ...base,
        prevUpdatedLabel: prev.updatedLabel || null,
        currUpdatedLabel: result.updatedLabel || null,
        added: added.slice(0, 12),
        removed: removed.slice(0, 12)
      });
    }
  }

  nextTargets[target.id] = {
    ...base,
    status: "ok",
    checkedAt: nowIso,
    updatedLabel: result.updatedLabel,
    fingerprint: result.fingerprint,
    keyLines: result.keyLines,
    ...(openFinding ? { openFinding } : {})
  };
}

fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
fs.writeFileSync(
  REPORT_PATH,
  JSON.stringify(
    {
      checkedAt: nowIso,
      totalTargets: config.targets.length,
      changedCount: changed.length,
      goneCount: gone.length,
      unavailableCount: unavailable.length,
      targets: nextTargets
    },
    null,
    2
  ) + "\n",
  "utf8"
);

console.log(`公式一次情報監視完了: 対象${config.targets.length}件 / 変更検出${changed.length}件 / ページがなくなった可能性${gone.length}件 / 判定不能${unavailable.length}件`);

if (gone.length > 0) {
  console.log("\n[ページがなくなった可能性（404・410）。現在の公式ページを探して、監視先とガイドのリンクを直してください]");
  for (const g of gone) {
    console.log(`- ${g.municipality} - ${g.title}: ${g.reason} | ${g.url}（${g.detectedOn} から）`);
    console.log(`  対応ガイドページ: ${g.guidePages.join(", ")}`);
  }
}

if (unavailable.length > 0) {
  console.log("\n[判定不能（403・429・5xx・通信不能。前回の内容を維持）]");
  for (const u of unavailable) {
    console.log(`- ${u.municipality} (${u.id}): ${u.reason} | ${u.url}`);
  }
}

if (changed.length > 0) {
  console.log("\n[重要変更を検出した公式ページ]");
  for (const c of changed) {
    console.log(`\n■ ${c.municipality} - ${c.title}`);
    console.log(`  公式URL: ${c.url}`);
    console.log(`  対応ガイドページ: ${c.guidePages.join(", ")}`);
    console.log(`  更新日表示: ${c.prevUpdatedLabel || "(なし)"} -> ${c.currUpdatedLabel || "(なし)"}`);
    if (c.added.length) {
      console.log("  + 追加・変更された行:");
      for (const line of c.added) console.log(`    + ${line}`);
    }
    if (c.removed.length) {
      console.log("  - 削除・変更前の行:");
      for (const line of c.removed) console.log(`    - ${line}`);
    }
  }
}

if (findingsPath) {
  const pages = (item) => item.guidePages.map((page) => `\`${page}\``).join("、");
  const list = (lines, mark) => lines.map((line) => `${mark} ${line}`).join("\n");
  const steps = "確かめ終えたら `sources/guide-official-watch.json` のこの対象に `reviewedAt`（公式ページを開いて確かめた日）を書くと、次の監視でこのIssueを自動で閉じます。";
  const findings = [
    ...gone.filter((g) => g.isNew).map((g) => ({
      key: `guide-source:${g.id}`, state: "open",
      title: `【要確認】${g.municipality}「${g.title}」の公式ページがなくなった可能性`,
      body: `公式ページが ${g.reason} を返しました（${today}）。\n\n- URL：${g.url}\n- 対応するガイド：${pages(g)}\n\n現在の公式ページを探し、ガイドのリンクと \`sources/guide-official-watch.json\` の \`url\` を直してください。直すか、ページが再び表示されると、このIssueを自動で閉じます。`
    })),
    ...changed.map((c) => ({
      key: `guide-source:${c.id}`, state: "open",
      title: `【要ガイド更新】${c.municipality}「${c.title}」の公式ページに変更`,
      body: `期限・窓口・運用などの記載が変わりました（${today}）。\n\n- URL：${c.url}\n- 対応するガイド：${pages(c)}\n- 更新日の表示：${c.prevUpdatedLabel || "（なし）"} → ${c.currUpdatedLabel || "（なし）"}\n\n\`\`\`diff\n${[list(c.added, "+"), list(c.removed, "-")].filter(Boolean).join("\n")}\n\`\`\`\n\n${steps}`
    })),
    ...resolved.filter((r) => !changed.some((c) => c.id === r.id) && !gone.some((g) => g.id === r.id)).map((r) => ({
      key: `guide-source:${r.id}`, state: "resolved", title: "", body: `解決したので閉じます：${r.reason}（${today}）。`
    }))
  ];
  fs.writeFileSync(findingsPath, JSON.stringify(findings, null, 2) + "\n");
}

if (checkMode && (changed.length > 0 || gone.some((g) => g.isNew))) process.exit(1);
