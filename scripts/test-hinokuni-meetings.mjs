#!/usr/bin/env node

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const window = {};
new Function("window", read("data/minutes-data.js"))(window);

const meeting = window.MINUTES_DATA.meetings.find(item => item.meeting === 538);
assert.ok(meeting, "火の国会議第538回が構造化議事録に必要です");
assert.equal(meeting.date, "2026-10-23");
assert.equal(meeting.series, 47);
assert.equal(meeting.pages, 20);
assert.equal(meeting.attendance.total, 35);

const serialized = JSON.stringify(meeting);
const flyers = [
  "被災家屋対処説明会チラシ_宇城.pdf",
  "被災家屋対処説明会チラシ_観行寺.pdf",
  "被災家屋対処説明会チラシ_氷川町pdf.pdf",
  "被災家屋対処説明会チラシ_妙見.pdf"
];
for (const flyer of flyers) {
  assert.ok(fs.existsSync(path.join(root, "sources/hinokuni-meetings", flyer)), `${flyer} が保存されていません`);
  assert.ok(serialized.includes(flyer), `${flyer} が第538回の構造化議事録から参照できません`);
}

const html = read("meetings.html");
for (const flyer of flyers) assert.ok(html.includes(flyer), `${flyer} が meetings.html から参照できません`);
assert.match(html, /第538回（10月23日）議事録PDF/, "JavaScript無効時にも第538回PDFを参照できる必要があります");
assert.match(html, /正しくは\s*<a href="tel:08047538384">080-4753-8384<\/a>/, "氷川町チラシの正しい電話番号を表示する必要があります");
assert.doesNotMatch(html, /tel:09047538384/, "氷川町チラシの誤った電話番号を電話リンクにしてはいけません");
assert.match(serialized, /チラシ記載の先頭090は誤りで、第538回議事録に正しくは080と明記/, "氷川町チラシの電話番号訂正根拠が必要です");

const topics = JSON.parse(read("sources/site-topics.json"));
assert.ok(topics.some(item => item.url === "meetings.html?meeting=538"), "第538回の更新情報がトップページ用データに必要です");

const meeting539 = window.MINUTES_DATA.meetings.find(item => item.meeting === 539);
assert.ok(meeting539, "火の国会議第539回が構造化議事録に必要です");
assert.equal(meeting539.date, "2026-10-27");
assert.equal(meeting539.series, 48);
assert.equal(meeting539.pages, 20);
assert.equal(meeting539.attendance.total, 37);
assert.match(html, /第539回（10月27日）議事録PDF/, "JavaScript無効時にも第539回PDFを参照できる必要があります");
assert.ok(topics.some(item => item.url === "meetings.html?meeting=539"), "第539回の更新情報がトップページ用データに必要です");

const meeting541 = window.MINUTES_DATA.meetings.find(item => item.meeting === 541);
assert.ok(meeting541, "火の国会議第541回が構造化議事録に必要です");
assert.equal(meeting541.date, "2026-11-10");
assert.equal(meeting541.series, 50);
assert.equal(meeting541.pages, 20);
assert.equal(meeting541.attendance.total, 27);
assert.match(html, /第541回（11月10日）議事録PDF/, "JavaScript無効時にも第541回PDFを参照できる必要があります");
assert.ok(topics.some(item => item.url === "meetings.html?meeting=541"), "第541回の更新情報がトップページ用データに必要です");

const meeting542 = window.MINUTES_DATA.meetings.find(item => item.meeting === 542);
assert.ok(meeting542, "火の国会議第542回が構造化議事録に必要です");
assert.equal(meeting542.date, "2026-11-17");
assert.equal(meeting542.series, 51);
assert.equal(meeting542.pages, 22);
assert.equal(meeting542.attendance.total, 33);
assert.match(html, /第542回（11月17日）議事録PDF/, "JavaScript無効時にも第542回PDFを参照できる必要があります");
assert.ok(topics.some(item => item.url === "meetings.html?meeting=542"), "第542回の更新情報がトップページ用データに必要です");

console.log("火の国会議第538回・第539回・第541回・第542回・被災家屋対処説明会チラシ4件・氷川町電話番号訂正の検査 OK");

new Function("window", read("data/report-data.js"))(window);
for (const [number, date, total] of [[543, "2026-11-24", 39], [544, "2026-12-01", 35]]) {
  const entry = window.MINUTES_DATA.meetings.find(item => item.meeting === number);
  assert.equal(entry.date, date);
  assert.equal(entry.pages, 21);
  assert.equal(entry.attendance.total, total);
  assert.ok(fs.existsSync(path.join(root, entry.pdf)));
  assert.ok(html.includes(encodeURI(entry.pdf)));
  assert.ok(topics.some(item => item.url === `meetings.html?meeting=${number}`));
  assert.ok(Object.values(window.REPORT_DATA).some(items => Array.isArray(items)
    && items.some(item => item.meeting === number && item.pdf === entry.pdf && item.date === date)));
}

const latestRecord = window.MINUTES_DATA.meetings.find(m => m.meeting === 546);
assert.equal(latestRecord.date, "2026-12-15");
assert.equal(latestRecord.series, 55);
assert.equal(latestRecord.pages, 21);
assert.equal(latestRecord.disasterDay, 141);
assert.deepEqual(latestRecord.attendance, { onsite: 12, online: 21, total: 33 });
const groups546 = latestRecord.sections.flatMap(s => s.groups);
assert.ok(groups546.every(g => g.page >= 1 && g.page <= latestRecord.pages && g.items.length));
for (const theme of window.MINUTES_DATA.themes) assert.ok(groups546.some(g => g.theme === theme.key), theme.key);
const table546 = latestRecord.sections.find(s => s.key === "vc").vcTable;
assert.equal(table546.page, 7);
assert.deepEqual(table546.rows.map(row => row.name), ["八代市", "宇土市", "宇城市", "氷川町"]);
const vc546 = JSON.stringify(table546);
assert.match(vc546, /宇城市.*12月は活動休止中/);
assert.match(vc546, /宇土市.*随時型/);
assert.doesNotMatch(JSON.stringify(latestRecord), /zoom\.us|パスコード|ミーティングID/);
for (const [number, evacuees, shelters] of [[545, 685, 17], [546, 638, 16]]) {
  const m = window.MINUTES_DATA.meetings.find(entry => entry.meeting === number);
  const rows = window.REPORT_DATA.days.filter(day => day.meeting === number);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].date, m.date);
  assert.equal(rows[0].pdf, m.pdf);
  assert.equal(rows[0].stats.evacuees, evacuees);
  assert.equal(rows[0].stats.shelters, shelters);
  assert.ok(fs.existsSync(path.join(root, m.pdf)) && html.includes(encodeURI(m.pdf)));
}
assert.ok(topics.some(item => item.url === "meetings.html?meeting=546"));
assert.ok(read("volunteer-centers.html").includes(encodeURI(latestRecord.pdf) + "#page=7"));
console.log("火の国会議第545・546回の日々の記録、全分野・PDF・災害VCの出典 OK");
