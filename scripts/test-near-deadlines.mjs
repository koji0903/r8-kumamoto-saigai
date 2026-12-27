// 「期限が近い手続き」：きょう・あすが締切のものが、件数の都合や自治体の違いで抜けないことを確かめる
import assert from "node:assert/strict";
import fs from "node:fs";
import { pickNearDeadlines } from "../assets/js/pages/near-deadlines.mjs";

const at = text => new Date(`${text}+09:00`);
const items = [
  { due: "2026-12-27", time: "16:00" }, { due: "2026-12-27" },
  ...Array.from({ length: 7 }, () => ({ due: "2026-12-28" })),
  { due: "2026-12-31" }, { due: "2027-01-08" },
];
assert.equal(pickNearDeadlines(items, at("2026-12-27T15:59:00")).length, 9, "きょう・あすの締切は5件を超えても全部");
assert.equal(pickNearDeadlines(items, at("2026-12-27T16:00:00")).length, 8, "締切時刻を過ぎたものは隠す");
assert.equal(pickNearDeadlines(items, at("2026-12-28T00:00:00")).length, 7);
assert.equal(pickNearDeadlines(items, at("2026-12-29T00:00:00")).length, 2);
const later = Array.from({ length: 8 }, () => ({ due: "2027-01-29" }));
assert.equal(pickNearDeadlines(later, at("2026-12-27T12:00:00")).length, 5, "急ぎでなければ5件まで");

// 5市町以外の解体の期限も、総合ポータルに載っていること（解体ダッシュボードの正本と照合）
const html = fs.readFileSync("disaster.html", "utf8").match(/<!-- NEAR_DEADLINES_START[\s\S]*?<!-- NEAR_DEADLINES_END -->/)[0];
const first = html.match(/data-near-due="([\d-]+)"/)[1];
const { municipalities } = JSON.parse(fs.readFileSync("sources/demolition-data.json", "utf8"));
for (const m of municipalities.filter(x => !["kumamoto", "uto", "uki", "hikawa", "yatsushiro"].includes(x.id))) {
  const p = m.procedures.public;
  if (!p.deadline || p.closed || p.relativeRule || p.deadline < first) continue;
  const row = html.split("<li ").find(x => x.includes(`${m.name} ${p.label || "公費解体の申請"}`));
  assert.ok(row, `${m.name}の公費解体の期限がありません`);
  assert.ok(row.includes(`data-near-due="${p.deadline}"`) && (!p.time || row.includes(`data-near-time="${p.time}"`)), `${m.name}の期限・時刻が正本と違います`);
}
console.log("期限が近い手続き（きょう・あすの締切・5市町以外の解体）OK");
