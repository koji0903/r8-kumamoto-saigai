/**
 * 期限切れの検査
 *
 * 過ぎた日付が「受付中」「まで延長」「申請できます」などと一緒に出ている文を探す。
 * 終わった期限をいま使えるように見せる案内は、申請の機会や信頼を損なうため。
 *
 * 使い方:
 *   node scripts/check-expired-deadlines.mjs                 … 一覧を出し、見つかれば終了コード1（プルリクエスト用）
 *   node scripts/check-expired-deadlines.mjs --warn          … 警告だけ出して終了コード0（定期更新用）
 *   node scripts/check-expired-deadlines.mjs --today=2027-01-30 … その日付で調べる（先の期限切れの下見）
 *
 * 誤検出は sources/expired-deadline-allow.json に、理由と見直し日を添えて登録する。
 */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const jstToday = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);

// 会議の記録・当時の資料・自動収集の一覧は、過去の日付が載っていて当然なので対象外
const isRecordPage = (name) => /^(timeline|meetings|hq-.*|official-timeline|minutes-.*)\.html$/.test(name) || /^google.*\.html$/.test(name);

const ACTIVE = /受付中|受け付けています|受付しています|受け付けております|まで延長|延長され|延長しました|延長中|申請できます|申し込めます|申込めます|募集中|募集しています|利用できます|実施中|開設中|受付期限|申請期限|申込期限|締切/u;
const ENDED = /終了|締め切ら|締め切り済|締切済|受付は終わ|過ぎ|期限切れ|当時|過去|でした|していました|いました|だった|記録|満了|旧|で締切|経過/u;
// 発表日・更新日・基準日・開始日など、期限ではない日付
const NOT_DEADLINE = /^(?:[（(][^）)]*[）)])?(?:に|の|、)?\s*(?:公式)?(?:更新|発表|公表|公開|現在|時点|以降|から|より|付|改定|改正|延長|申請期限が延長|申請期限を延長|発生|発災|確認|に開いて|に公式|開始|までに?の?契約|(?!まで)[^。]{0,14}延長)/u;

// 「公式案内を確認：2026/12/27」のように、直前の語で確認日・更新日・受付開始日と分かる日付も期限ではない
const NOT_DEADLINE_BEFORE = /(?:(?:確認|更新)(?:日)?[：:]|受付開始)\s*$/u;

const pad = (n) => String(n).padStart(2, "0");
const toHalf = (s) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

/**
 * 文に出てくる日付を YYYY-MM-DD にする。年がないものは発災（2026年7月）以降の1年として読む。
 * 更新日・発表日など期限ではない日付は除く（all: true なら除かない）
 */
export function datesIn(sentence, { all = false } = {}) {
  const text = toHalf(sentence);
  const out = [];
  let year = null;
  const push = (m, date) => { if (all || !(NOT_DEADLINE.test(text.slice(m.index + m[0].length)) || NOT_DEADLINE_BEFORE.test(text.slice(0, m.index)))) out.push(date); };
  const re = /(?:(20\d\d)年|令和(\d+|元)年|R(\d+)[.．／/])?(?:（20\d\d年）)?\s*(\d{1,2})(?:月|[.．])\s*(\d{1,2})(?:日|(?=[^\d.．]|$))|(20\d\d)[-/](\d{1,2})[-/](\d{1,2})/gu;
  for (const m of text.matchAll(re)) {
    if (m[6]) { push(m, `${m[6]}-${pad(m[7])}-${pad(m[8])}`); year = Number(m[6]); continue; }
    if (!m[0].includes("月") && !m[3]) continue; // 「3.5」などの小数は日付ではない
    const month = Number(m[4]); const day = Number(m[5]);
    if (month < 1 || month > 12 || day < 1 || day > 31) continue;
    if (m[1]) year = Number(m[1]);
    else if (m[2]) year = 2018 + (m[2] === "元" ? 1 : Number(m[2]));
    else if (m[3]) year = 2018 + Number(m[3]);
    else year = month >= 7 ? 2026 : 2027;
    push(m, `${year}-${pad(month)}-${pad(day)}`);
  }
  return out;
}

const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/** HTMLを、見た目のひとまとまり（段落・セル・項目）ごとの文に分ける */
export function sentencesOf(html) {
  const text = decode(html
    // トップの「最新トピックス」は日付つきのお知らせの記録、「期限が近い手続き」は過ぎた期限を画面側で隠し、次の生成で消す
    .replace(/<!-- TOPICS_START -->[\s\S]*?<!-- TOPICS_END -->/g, "")
    .replace(/<!-- NEAR_DEADLINES_START[^>]*-->[\s\S]*?<!-- NEAR_DEADLINES_END -->/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|template|svg)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<head\b[\s\S]*?<\/head>/i, (head) => (head.match(/<title>[\s\S]*?<\/title>|<meta name="description" content="[^"]*"/gi) || []).map((x) => x.replace(/<meta name="description" content="/, "").replace(/"$/, "")).join("\n") + "\n")
    .replace(/<\/?(?:p|li|ul|ol|div|section|article|aside|header|footer|main|nav|h[1-6]|td|th|tr|table|dl|dt|dd|details|summary|figure|figcaption|label|button|option|br)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, ""));
  return text.split(/\n|。/u).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
}

export function findExpired(html, today) {
  const hits = [];
  for (const sentence of sentencesOf(html)) {
    if (!ACTIVE.test(sentence) || ENDED.test(sentence)) continue;
    const dates = datesIn(sentence);
    if (!dates.length) continue;
    const last = dates.sort().at(-1);
    // 文の中でいちばん後の日付が過ぎていれば、その文が示す期限は終わっている
    if (last < today && last >= "2026-07-28") hits.push({ date: last, sentence });
  }
  return hits;
}

/** 画面の「結果」などを作る JavaScript と、生活再建ナビの制度データの文を取り出す */
export function findExpiredInCode(source, today) {
  const hits = [];
  for (const sentence of source.replace(/^\s*\/\/.*$/gm, "").replace(/<\/?[a-z][^>]*>/gi, "").split(/\n|。|["'`]/u).map((s) => s.trim())) {
    if (!sentence || ENDED.test(sentence) || !(ACTIVE.test(sentence) || /まで|期限/u.test(sentence))) continue;
    const last = datesIn(sentence).sort().at(-1);
    if (last && last < today && last >= "2026-07-28") hits.push({ date: last, sentence });
  }
  return hits;
}

const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true })
  .flatMap((entry) => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]);

export function loadAllow() {
  const file = path.join(root, "sources/expired-deadline-allow.json");
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")).items : [];
}

export function checkSite(today) {
  const allow = loadAllow();
  const results = [];
  for (const name of fs.readdirSync(root).filter((n) => n.endsWith(".html") && !isRecordPage(n)).sort()) {
    const html = fs.readFileSync(path.join(root, name), "utf8");
    for (const hit of findExpired(html, today)) {
      if (allow.some((a) => a.page === name && hit.sentence.includes(a.text))) continue;
      results.push({ page: name, ...hit });
    }
  }
  for (const name of [...walk("assets/js").filter((n) => /\.m?js$/.test(n)), "public-data/recovery/programs.json"].sort()) {
    for (const hit of findExpiredInCode(fs.readFileSync(path.join(root, name), "utf8"), today)) {
      if (allow.some((a) => a.page === name && hit.sentence.includes(a.text))) continue;
      results.push({ page: name, ...hit });
    }
  }
  return results;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const today = process.argv.find((a) => a.startsWith("--today="))?.slice(8) || jstToday();
  const warn = process.argv.includes("--warn");
  const results = checkSite(today);
  for (const r of results) console.log(`${warn && process.env.GITHUB_ACTIONS ? "::warning::" : ""}${r.page} [${r.date}] ${r.sentence.slice(0, 170)}`);
  if (results.length) {
    console.log(`期限切れの検査：過ぎた日付が受付中のように出ている可能性 ${results.length}件（基準日 ${today}）`);
    if (!warn) process.exitCode = 1;
  } else console.log(`期限切れの検査 OK（基準日 ${today}）`);
}
