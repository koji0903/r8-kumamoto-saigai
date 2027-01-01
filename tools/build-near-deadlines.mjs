#!/usr/bin/env node
/**
 * 「期限が近い手続き」の欄を、public-data/recovery/deadlines.json（期限の正本）から生成する。
 *
 * - 対象ページには <!-- NEAR_DEADLINES_START municipality="uto" --> 〜 <!-- NEAR_DEADLINES_END --> を置く
 *   （municipality="all" は5市町すべて）。
 *   "all" には、5市町以外の解体の期限も sources/demolition-data.json（解体の正本）から加える。
 * - HTMLには、生成した日（日本時間）以降の期限を近い順にすべて出す。過ぎた期限は載せない。
 *   ブラウザ側（assets/js/pages/near-deadlines.mjs）は、そのあと過ぎたものを隠し、近い5件と、きょう・あすが締切のものを見せる。
 * - --check は「いま載っている最初の期限より前で、まだ過ぎていない期限が抜けていないか」も含めて調べる。
 *   日付が変わっただけでは失敗しない（過ぎた期限は次の定期更新で消える）。
 * - 制度カードの中の <!-- DEADLINE_LINE loan:uto --> 〜 <!-- /DEADLINE_LINE --> に、その制度・市町の期限の1行を入れる。
 *   同じ期限をページごとに手書きすると食い違うため、期限を変えるときは deadlines.json だけを直す。
 * - あわせて <!-- MEETING_COUNT_START --> 〜 <!-- MEETING_COUNT_END --> に議事録の実際の件数を入れる。
 *
 *   node tools/build-near-deadlines.mjs          # 生成・更新
 *   node tools/build-near-deadlines.mjs --check  # 差分検査
 */
import { readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { procedures } from "./demolition-procedures.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const checkOnly = process.argv.includes("--check");
const NAMES = { uto: "宇土市", uki: "宇城市", hikawa: "氷川町", yatsushiro: "八代市", kumamoto: "熊本市", common: "県内共通" };
// 相談会の開催日は手続きの期限ではないので載せない
const EXCLUDED_TYPES = new Set(["相談会開催日", "次回募集", "随時受付"]);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const { deadlines, coreSubjects } = JSON.parse(await readFile(join(ROOT, "public-data/recovery/deadlines.json"), "utf8"));
const demolition = JSON.parse(await readFile(join(ROOT, "sources/demolition-data.json"), "utf8"));
const otherTowns = demolition.municipalities.filter(m => !NAMES[m.id]);
const otherDemolition = otherTowns.flatMap(procedures)
  .filter(p => p.deadline && !p.closed && !p.relativeRule)
  .map(p => ({
    deadlineId: `demolition-${p.id}-${p.key}`, municipalityId: p.id, title: `${p.name} ${p.label}${p.contactOnly ? '（役場に要確認）' : ''}`, date: p.deadline,
    endAt: p.time ? `${p.deadline}T${p.time}:00+09:00` : null, deadlineType: /提出$/.test(p.label) ? "不足書類提出期限" : "申請期限",
    officialStatus: "open", url: p.url, verifiedAt: p.checked,
  }));
const nameOf = id => NAMES[id] || otherTowns.find(m => m.id === id).name;
// 同じ日の中では、締切時刻の早い順（時刻の指定がないものは後ろ）
const sortKey = d => `${d.date} ${d.endAt?.match(/T(\d{2}:\d{2})/)?.[1] || "24:00"} ${d.deadlineId}`;
const minutes = {};
vm.runInNewContext(await readFile(join(ROOT, "data/minutes-data.js"), "utf8"), { window: minutes });
const meetingCount = minutes.MINUTES_DATA.meetings.length;

const displayDate = date => {
  const day = new Date(`${date}T00:00:00Z`);
  return `${day.getUTCFullYear()}年${day.getUTCMonth() + 1}月${day.getUTCDate()}日（${"日月火水木金土"[day.getUTCDay()]}）`;
};

const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

function render(municipality, from) {
  if (municipality !== "all" && !NAMES[municipality]) throw new Error(`municipality の指定を確認してください: ${municipality}`);
  const rows = [...deadlines, ...(municipality === "all" ? otherDemolition : [])]
    .filter(d => d.date && d.officialStatus === "open" && !EXCLUDED_TYPES.has(d.deadlineType))
    .filter(d => d.date >= from)
    .filter(d => municipality === "all" || d.municipalityId === municipality || d.municipalityId === "common")
    .sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const items = rows.map(d => {
    const time = d.endAt?.match(/T(\d{2}:\d{2})/)?.[1];
    const showTime = time && time !== "23:59";
    const external = /^https?:/.test(d.url);
    const [, m, day] = d.verifiedAt.split("-").map(Number);
    return `          <li class="near-deadline" data-near-due="${esc(d.date)}"${showTime ? ` data-near-time="${time}"` : ""}>
            <p class="near-deadline-date"><b>${displayDate(d.date)}${showTime ? ` ${time}` : ""}</b><span class="near-deadline-type">${esc(d.deadlineType)}</span></p>
            <p><a href="${esc(d.url)}"${external ? ' target="_blank" rel="noopener"' : ""}>${esc(d.title)}${external ? " ↗" : " →"}</a></p>
            <p class="near-deadline-note">${esc(nameOf(d.municipalityId))}・${m}月${day}日に確認</p>
          </li>`;
  }).join("\n");
  return `
      <section class="near-deadlines" id="near-deadlines" aria-labelledby="near-deadlines-title">
        <h2 id="near-deadlines-title">期限が近い手続き</h2>
        <p>申請の締切、書類の提出、工事の完了など、種類の違う期限が並んでいます。<b>すべての期限ではありません。</b>ここにない制度は、市町の窓口へご確認ください。</p>
        <ol class="near-deadline-list">
${items}
        </ol>
        <p class="near-deadlines-empty" hidden>この一覧に、これから来る期限はありません。市町の窓口へご確認ください。</p>
        <p class="near-deadlines-more"><a href="my-recovery.html">質問に答えて、使える支援と期限を探す →</a></p>
      </section>
      `;
}

/** 制度カードに入れる、期限の1行 */
function deadlineLine(refs) {
  const rows = refs.trim().split(/\s+/).map(ref => {
    const [subject, municipality] = ref.split(":");
    const item = coreSubjects[subject]?.[municipality];
    if (!item) throw new Error(`期限の1行の指定を確認してください: ${ref}`);
    const label = coreSubjects[subject].deadlineLabel;
    const [, m, d] = item.verifiedAt.split("-").map(Number);
    const checked = `<small>${m}月${d}日に公式で確認</small>`;
    const dates = item.deadlineIds.map(id => deadlines.find(x => x.deadlineId === id)).filter(x => x.date);
    if (item.status === "closed") return `<span class="ds-status" data-status="closed">受付終了</span> ${esc(item.note)} ${checked}`;
    if (item.status === "unknown") return `<b>${esc(label)}</b> 確認できていません（${esc(item.note)}）。窓口へご確認ください ${checked}`;
    if (!dates.length) return `<span class="ds-status" data-status="open">募集中</span> ${esc(item.note)} ${checked}`;
    const text = dates.map(x => {
      const time = x.endAt?.match(/T(\d{2}):(\d{2})/);
      const showTime = time && `${time[1]}:${time[2]}` !== "23:59" ? `${Number(time[1])}時${time[2] === "00" ? "" : `${Number(time[2])}分`}` : "";
      return `${item.labels?.[x.deadlineId] ? `${esc(item.labels[x.deadlineId])} ` : ""}<time datetime="${x.date}">${displayDate(x.date)}${showTime}</time>`;
    }).join("、");
    return `<b>${esc(label)}</b> ${text}${item.note ? `（${esc(item.note)}）` : ""} ${checked}`;
  });
  return `<p class="ds-deadline">${rows.join("<br>")}</p>`;
}

const stale = [];
let lines = 0;
let sections = 0;
for (const file of (await readdir(ROOT)).filter(name => name.endsWith(".html"))) {
  const path = join(ROOT, file);
  const html = await readFile(path, "utf8");
  let next = html.replace(/(<!-- NEAR_DEADLINES_START municipality="([a-z]+)" -->)([\s\S]*?)(<!-- NEAR_DEADLINES_END -->)/g,
    (_, start, municipality, current, end) => {
      sections += 1;
      const first = current.match(/data-near-due="([\d-]+)"/)?.[1];
      // 検査のときだけ、生成後に過ぎた期限が残っていることを許す
      const from = checkOnly && first && first < today ? first : today;
      return `${start}${render(municipality, from)}${end}`;
    });
  next = next.replace(/(<!-- MEETING_COUNT_START -->)[\s\S]*?(<!-- MEETING_COUNT_END -->)/g, (_, start, end) => `${start}全${meetingCount}回${end}`);
  next = next.replace(/(<!-- DEADLINE_LINE ([a-z: -]+?) -->)[\s\S]*?(<!-- \/DEADLINE_LINE -->)/g, (_, start, refs, end) => { lines += 1; return `${start}${deadlineLine(refs)}${end}`; });
  if (next === html) continue;
  if (checkOnly) stale.push(file); else await writeFile(path, next);
}
if (stale.length) {
  console.error(`「期限が近い手続き」が未更新です: ${stale.join(", ")}\nnode tools/build-near-deadlines.mjs を実行してください。`);
  process.exit(1);
}
console.log(`期限が近い手続き・議事録の件数: ${sections}ページ・制度カードの期限 ${lines}か所／全${meetingCount}回 ${checkOnly ? "一致しています OK" : "を生成しました"}`);
