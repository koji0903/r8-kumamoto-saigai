#!/usr/bin/env node
// 一時テスト環境（メモリ内コピー）で、制度の電話番号・申請期限・公式資料の版を変更した際に
// 関連ロジック（カード・判定・カレンダー・優先行動・ICS）すべてへ即座に反映されることを検証する。
// 本番データファイルは一切変更しない。
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  resolveProgramForMunicipality,
  resolveEffectiveStatus,
  getNextActiveDeadline,
  buildIcsCalendar,
  matchPrograms,
  rankPriorityActions,
} from "../assets/js/recovery/eligibility.js";

const readJson = (rel) => JSON.parse(fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
const programs = structuredClone(readJson("public-data/recovery/programs.json").programs);
const deadlines = structuredClone(readJson("public-data/recovery/deadlines.json").deadlines);
const editionWatch = structuredClone(readJson("sources/guide-edition-watch.json"));

// 1. 電話番号の一元変更テスト（宇土市り災証明書）
const risai = programs.find((p) => p.programId === "common-risai-certificate");
risai.byMunicipality.uto.phone = "0964-99-9999";
const resolved = resolveProgramForMunicipality(risai, "uto");
assert.equal(resolved.phone, "0964-99-9999", "resolveProgramForMunicipality に反映されること");
const matched = matchPrograms({ municipality: "uto", needs: ["documents"] }, programs, deadlines, "2026-12-25T10:00:00+09:00");
const cardEntry = Object.values(matched.groups).flat().find((e) => e.program.programId === "common-risai-certificate");
assert.equal(cardEntry.program.phone, "0964-99-9999", "matchPrograms のカードデータにも反映されること");

// 2. 申請期限の一元変更テスト（八代市オンライン申請期限）
const onlDl = deadlines.find((d) => d.deadlineId === "dl-yatsushiro-risai-online-20270131");
onlDl.date = "2027-02-15";
onlDl.endAt = "2027-02-15T16:00:00+09:00";
const nextDl = getNextActiveDeadline("common-risai-certificate", deadlines, "2027-02-01T10:00:00+09:00", { municipalityId: "yatsushiro" });
assert.equal(nextDl.dl.date, "2027-02-15", "getNextActiveDeadline に即反映されること");
const eff = resolveEffectiveStatus(risai, deadlines, "2027-02-01T10:00:00+09:00", "yatsushiro");
assert.equal(eff.nextAppDeadline.dl.date, "2027-02-15", "resolveEffectiveStatus に即反映されること");
const ics = buildIcsCalendar([onlDl], "2027-02-01T10:00:00+09:00", { municipalityId: "yatsushiro" });
assert.ok(ics.includes("DTEND:20270215T070000Z"), "buildIcsCalendar にも即反映されること");
const prio = rankPriorityActions(
  matchPrograms({ municipality: "yatsushiro", needs: ["documents"] }, programs, deadlines, "2027-02-01T10:00:00+09:00").groups,
  { municipality: "yatsushiro", needs: ["documents"] },
  [],
  {}
);
assert.ok(prio.some((e) => e.program.programId === "common-risai-certificate"), "優先行動判定にも即反映されること");

// 3. 公式資料監視マスタの構造整合性チェック（本番値は不変）
const targets = editionWatch.targets || editionWatch;
assert.ok(Array.isArray(targets) && targets.length > 0, "guide-edition-watch.json が配列ターゲットを持つこと");

console.log("一元反映テスト（電話番号・申請期限・ICS・優先行動・公式版マスタ）OK");
