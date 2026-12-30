#!/usr/bin/env node
/**
 * 6制度×5市町の期限と受付状況の食い違いを検査する。
 *
 * 正本は public-data/recovery/deadlines.json（coreSubjects と deadlines）。
 * 生活再建ナビはこのファイルを直接読む。ほかのページは、期限を書いた欄に
 *   data-deadline-ref="loan:uto"（制度:市町。複数は空白区切り）
 * を付け、その欄の文に正本の日付があるか、終わった募集が受付中に見えないかを照合する。
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { datesIn } from "./check-expired-deadlines.mjs";

const { coreSubjects, deadlines } = JSON.parse(fs.readFileSync("public-data/recovery/deadlines.json", "utf8"));
const byId = new Map(deadlines.map((d) => [d.deadlineId, d]));
const MUNICIPALITIES = ["kumamoto", "uto", "uki", "hikawa", "yatsushiro"];
const errors = [];

for (const [subject, entry] of Object.entries(coreSubjects)) for (const muni of MUNICIPALITIES) {
  const item = entry[muni];
  if (!item) { errors.push(`deadlines.json: ${subject}:${muni} がありません`); continue; }
  for (const id of item.deadlineIds) if (!byId.has(id)) errors.push(`deadlines.json: ${subject}:${muni} の ${id} が deadlines にありません`);
  if (item.status !== "open" && !item.note) errors.push(`deadlines.json: ${subject}:${muni} は、受付中でない理由・期限が分からない理由（note）が必要です`);
}

/** 目印の付いた要素の中身を、開始タグと終了タグの数を合わせて取り出す */
function markedElements(html) {
  const out = [];
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*\bdata-deadline-ref="([^"]+)"[^>]*>/gi)) {
    const tag = m[1];
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
    re.lastIndex = m.index;
    let depth = 0; let end = html.length;
    for (let t = re.exec(html); t; t = re.exec(html)) {
      depth += t[1] ? -1 : 1;
      if (depth === 0) { end = t.index; break; }
    }
    const text = html.slice(m.index, end).replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    out.push({ refs: m[2].trim().split(/\s+/), text });
  }
  return out;
}

const found = new Map(); // "ページ" → Set(ref)
for (const page of fs.readdirSync(".").filter((f) => f.endsWith(".html"))) {
  for (const { refs, text } of markedElements(fs.readFileSync(page, "utf8"))) {
    const dates = new Set(datesIn(text, { all: true }));
    for (const ref of refs) {
      const [subject, muni] = ref.split(":");
      const item = coreSubjects[subject]?.[muni];
      if (!item) { errors.push(`${page}: data-deadline-ref="${ref}" は正本にありません`); continue; }
      if (!found.has(page)) found.set(page, new Set());
      found.get(page).add(ref);
      const where = `${page}（${coreSubjects[subject].name}・${muni}）`;
      for (const id of item.deadlineIds) {
        const date = byId.get(id)?.date;
        if (date && !dates.has(date)) errors.push(`${where}: 正本の期限 ${date} がありません → 「${text.slice(0, 90)}…」`);
      }
      if (item.status === "closed" && !/終了|締め切|締切|期限を過ぎ/.test(text)) errors.push(`${where}: 募集が終わったことが書かれていません → 「${text.slice(0, 90)}…」`);
      const hasClosedPeer = refs.some((r) => { const [s, mu] = r.split(":"); return coreSubjects[s]?.[mu]?.status === "closed"; });
      if (item.status === "open" && subject !== "temp-built" && !hasClosedPeer && /受付終了|受付は終了|受付を終了しました/.test(text.replace(/訂正（.*?(?:。|$)/, ""))) errors.push(`${where}: 受付中の制度が終了と書かれています`);
      if (item.status === "unknown" && !/期限.{0,40}(?:記載|確認|お尋ね|問い合わせ)|(?:確認|問い合わせ).{0,40}期限/.test(text)) errors.push(`${where}: 期限を確認できていないことが書かれていません → 「${text.slice(0, 90)}…」`);
    }
  }
}

// どのページで、どの制度を照合しているか（目印の外し忘れ・付け忘れを防ぐ）
const all = Object.keys(coreSubjects);
const demolition = ["demolition-public", "demolition-self"];
const required = {
  "priority-support-summary.html": MUNICIPALITIES.flatMap((m) => all.map((s) => `${s}:${m}`)),
  "risai-certificate.html": MUNICIPALITIES.map((m) => `risai:${m}`),
  "demolition.html": MUNICIPALITIES.flatMap((m) => demolition.map((s) => `${s}:${m}`)),
  "temporary-housing.html": ["temp-built:uto", "temp-built:yatsushiro"],
  "uto-handbook.html": ["saiken:uto", "repair:uto", "loan:uto", "temp-built:uto", ...demolition.map((s) => `${s}:uto`)],
  "uto-housing.html": ["temp-built:uto"],
  "uto-repair.html": ["repair:uto"],
  "yatsushiro-loan.html": ["loan:yatsushiro"],
  ...Object.fromEntries(MUNICIPALITIES.map((m) => [`${m}-demolition.html`, demolition.map((s) => `${s}:${m}`)])),
  "uto-support.html": ["saiken", "repair", "loan", ...demolition].map((s) => `${s}:uto`),
  // 宇城市の暮らしの支援ガイドには解体のカードがない（uki-support.html と uki-demolition.html で案内）
  "uki-living-support.html": ["saiken", "repair", "loan"].map((s) => `${s}:uki`),
  "hikawa-living-support.html": ["saiken", "repair", "loan", ...demolition].map((s) => `${s}:hikawa`),
  "yatsushiro-living-support.html": ["saiken", "repair", "loan", ...demolition].map((s) => `${s}:yatsushiro`),
  "kumamoto-living-support.html": [...all].map((s) => `${s}:kumamoto`),
  "uki-support.html": ["risai", "saiken", "repair", "loan", "temp-built", ...demolition].map((s) => `${s}:uki`),
  "hikawa-support.html": ["risai", "repair", "loan", "temp-built", ...demolition].map((s) => `${s}:hikawa`),
  "yatsushiro-support.html": ["saiken", "repair", "temp-built"].map((s) => `${s}:yatsushiro`),
  "kumamoto-support.html": ["risai", "saiken", "repair", "loan", "temp-built"].map((s) => `${s}:kumamoto`),
};
for (const [page, refs] of Object.entries(required)) for (const ref of refs) {
  if (!found.get(page)?.has(ref)) errors.push(`${page}: data-deadline-ref="${ref}" の目印がありません`);
}

assert.deepEqual(errors, [], `期限・受付状況の食い違い（正本は public-data/recovery/deadlines.json）:\n${errors.join("\n")}`);
const total = [...found.values()].reduce((sum, set) => sum + set.size, 0);
console.log(`期限の食い違い検査 OK（${Object.keys(coreSubjects).length}区分×5市町を${found.size}ページ・${total}か所で照合）`);
