import assert from 'node:assert/strict';
import fs from 'node:fs';

console.log('公費解体・自費解体 総合ガイドテスト開始');

const html = fs.readFileSync('demolition.html', 'utf8');
const ukiHtml = fs.readFileSync('uki-demolition.html', 'utf8');
const css = fs.readFileSync('demolition.css', 'utf8');
const topics = JSON.parse(fs.readFileSync('sources/site-topics.json', 'utf8'));

assert.match(html, /公式案内を確認：\d{4}\/\d{2}\/\d{2}/);
assert.ok(html.includes('確認済み13自治体'), '確認済み自治体数が表示されていません');
assert.ok(html.includes('13自治体で受付開始'), '受付中自治体数が表示されていません');

const municipalities = [
  '八代市', '宇土市', '宇城市', '熊本市', '氷川町', '益城町', '美里町',
  '西原村', '菊池市', '御船町', '嘉島町', '甲佐町', '菊陽町'
];
for (const municipality of municipalities) {
  assert.ok(html.includes(`<td><b>${municipality}</b></td>`), `${municipality}が比較表にありません`);
}

assert.ok(html.includes('受付開始 2026年9月15日'), '氷川町の延長後の申請期間がありません');
assert.ok(html.includes('契約期限を撤廃'), '氷川町の自費解体契約期限撤廃がありません');
assert.ok(html.includes('050-6887-2407'), '氷川町の予約電話1がありません');
assert.ok(html.includes('050-6887-3391'), '氷川町の予約電話2がありません');
assert.ok(html.includes('2026年12月28日（月）まで'), '益城町の最新申請期限（12月28日）がありません');
assert.ok(!html.includes('本日が原則期限'), '日付経過後に誤解を招く相対日付が残っています');
assert.ok(html.includes('2026年11月30日（月）まで'), '益城町のり災証明(2次調査)・被災証明の期限案内がありません');
assert.ok(html.includes('https://www.vill.nishihara.kumamoto.jp/kiji0032036/index.html'), '西原村の公式URLがありません');
assert.ok(html.includes('223件'), '宇土市の最新申請件数がありません');
assert.ok(html.includes('265棟'), '宇土市の最新申請棟数がありません');
assert.ok(html.includes('電話 / Web・月〜土'), '宇城市の現在の受付方式がありません');
assert.ok(html.includes('受付開始 2026年9月24日'), '宇城市の延長後の申請期間がありません');
assert.ok(html.includes('https://www.town.kikuyo.lg.jp/kiji0035711/index.html'), '菊陽町の公式URLがありません');
assert.ok(html.includes('受付開始 2026年11月6日'), '菊陽町の受付期間がありません');

assert.ok(!html.includes('電話予約（1日40枠・地区別日程）'), '宇城市の旧受付説明が残っています');
assert.ok(!html.includes('電話予約制（1日40枠・地区別）'), '宇城市の旧予約方式が残っています');
assert.ok(!html.includes('事前届出必須'), '宇城市の未確認の必須表現が残っています');
assert.ok(!html.includes('R8.11.30契約まで'), '宇城市の旧契約期限が残っています');
assert.ok(!html.includes('1日40枠を想定'), '宇城市の未確認の受付枠数が残っています');
assert.ok(!html.includes('<td><b>南阿蘇村</b></td>'), '公式受付を確認できない南阿蘇村が比較表に残っています');

assert.ok(ukiHtml.includes('https://www.city.uki.kumamoto.jp/toppage/important/2641256'), '宇城市の正式な一次情報URLがありません');
assert.ok(ukiHtml.includes('https://logoform.jp/f/6QI1j'), '宇城市のWeb予約フォームがありません');
assert.ok(ukiHtml.includes('令和9年3月31日'), '宇城市の最新申請期限がありません');
assert.ok(ukiHtml.includes('マニフェストD票またはE票'), '宇城市の自費解体チェックリストに沿ったマニフェスト表記がありません');
assert.ok(ukiHtml.includes('顔写真付きの公的証明書は1点'), '宇城市の本人確認書類要件がありません');
for (const obsolete of ['1日40枠', '地区別の優先受付', '令和8年11月30日までに契約', '事前届出が必須', 'A・B2・D・E票', 'kiji0037748', 'kiji_278851']) {
  assert.ok(!ukiHtml.includes(obsolete), `宇城市ページに旧情報が残っています: ${obsolete}`);
}

assert.ok(css.includes('.demolition-current-alert'), '重要更新の注意喚起スタイルがありません');
assert.ok(css.includes('.source-checked-note'), '公式確認日の注記スタイルがありません');
assert.ok(css.includes('.demolition-updates-shell'), '公式発表タイムラインのスタイルがありません');
assert.ok(css.includes('.demolition-update-card'), '公式発表カードのスタイルがありません');

// 自動更新マーカーと生成物の検証
assert.ok(html.includes('<!-- DEMOLITION_ALERT_START -->'), 'アラート自動更新マーカーがありません');
assert.ok(html.includes('<!-- DEMOLITION_METRICS_START -->'), 'メトリクス自動更新マーカーがありません');
assert.ok(html.includes('<!-- DEMOLITION_UPDATES_START -->'), '公式新着タイムライン自動更新マーカーがありません');
assert.ok(html.includes('<!-- DEMOLITION_TABLE_START -->'), '比較表自動更新マーカーがありません');
assert.ok(html.includes('<!-- DEMOLITION_DATE_START -->'), '確認日自動更新マーカーがありません');
assert.ok(html.includes('自治体公式 公費解体・被災家屋撤去の最新発表タイムライン'), '新着タイムラインの見出しがありません');
assert.ok(html.includes('自治体公式発表 連動更新中'), '自動収集連動バッジがありません');

assert.ok(fs.existsSync('sources/demolition-data.json'), 'sources/demolition-data.json が存在しません');
assert.ok(fs.existsSync('data/generated/demolition-data.js'), 'data/generated/demolition-data.js が存在しません');

const generatedDataContent = fs.readFileSync('data/generated/demolition-data.js', 'utf8');
assert.ok(generatedDataContent.includes('window.DEMOLITION_DATA ='), '生成されたJSのデータ構造が不正です');


const topic = topics.find(item => item.date === '2026-10-30' && item.targetPage === 'demolition.html');
assert.ok(topic, 'トップページ用の公費解体更新トピック（10/30）がありません');
assert.ok(topic.description.includes('氷川町'), '更新トピックに氷川町の変更がありません');
assert.ok(topic.description.includes('益城町'), '更新トピックに益城町の期限案内がありません');

const latestTopic = topics.find(item => item.date === '2026-11-19' && item.targetPage === 'demolition.html');
assert.ok(latestTopic, '最新の公費解体更新トピック（11/19）がありません');
assert.ok(latestTopic.description.includes('菊陽町'), '最新トピックに菊陽町の更新がありません');
assert.ok(latestTopic.description.includes('益城町'), '最新トピックに益城町の期限がありません');

console.log('公費解体・自費解体 総合ガイドテスト OK（13自治体・期限変更・公式リンク・旧表現除去）');

const comparisonRows = html.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/g);
for (const [town, phone, source, desk] of [
  // 美里町の公費解体ページ（juminsekatsu/3471.html）は2026年12月27日時点で404。町の地震情報ページへ案内する。
  ['美里町', '0964462116', '/gou-saigai_1/index.html', '電話で事前予約'],
  ['甲佐町', '0962341169', '/51/13994.html', '甲佐町水道管理センター']
]) {
  const row = comparisonRows.find(item => item.includes(`<b>${town}</b>`));
  for (const value of ['公費解体', 'data-due=', desk, source, `tel:${phone}`]) {
    assert.ok(row?.includes(value), `${town}の比較表に${value}がありません`);
  }
  assert.doesNotMatch(row, /11\.30|終了日は公式窓口へ確認|生涯学習センター/);
}
assert.doesNotMatch(html, /益城町・美里町 11\/30|美里町の解体申請、益城町/);

import { deadlineState, refreshDeadlines } from '../assets/js/pages/demolition-deadlines.mjs';
import { renderProcedures } from '../tools/demolition-procedures.mjs';
import { reviewDemolition } from './review-demolition.mjs';

const master = JSON.parse(fs.readFileSync('sources/demolition-data.json', 'utf8'));
const render = data => renderProcedures(data, String);
const fixture = structuredClone(master);
const misato = fixture.municipalities.find(m => m.id === 'misato');
misato.procedures.public.deadline = '2027-01-08';
const original = render(fixture);
const oldDate = misato.procedures.public.deadline;
misato.procedures.public.deadline = '2027-01-15';
const changed = render(fixture);
for (const key of ['alerts','upcoming','rows']) {
  assert.ok(changed[key].includes('2027年1月15日'));
  assert.equal(changed[key].split(oldDate).length, original[key].split(oldDate).length - 1);
}
const kosaRow = comparisonRows.find(row => row.includes('<b>甲佐町</b>'));
for (const term of ['有安701','1月以降','2次申請','抵当権設定者','事前に']) assert.ok(kosaRow.includes(term));
const mashiki = fixture.municipalities.find(m => m.id === 'mashiki');
const before = render(fixture).rows.split('<b>益城町</b>')[1].split('</tr>')[0];
mashiki.procedures.public.deadline = '2027-02-10';
const after = render(fixture).rows.split('<b>益城町</b>')[1].split('</tr>')[0];
assert.equal(before.split('</td>').at(-3), after.split('</td>').at(-3));
assert.match(after, /2026年12月18日/);
assert.match(after, /2026年11月30日/);
const day = '2026-12-25';
assert.equal(deadlineState(day,null,new Date('2026-12-24T15:00Z')), 'today');
assert.equal(deadlineState(day,null,new Date('2026-12-25T14:59Z')), 'today');
assert.equal(deadlineState(day,null,new Date('2026-12-25T15:00Z')), 'past');
assert.equal(deadlineState(day,'16:30',new Date('2026-12-25T07:29Z')), 'today');
assert.equal(deadlineState(day,'16:30',new Date('2026-12-25T07:30Z')), 'past');
assert.equal(deadlineState(null), 'unknown');
// 実際のカードを使い、同じ画面で時刻を進めて表示の切り替えを確認する。
{
  const cards = [...html.matchAll(/<article class="due-entry" hidden><h3>([^<]+)<\/h3>.*?data-due="([^"]*)" data-time="([^"]*)"/g)]
    .map(([, name, due, time]) => ({name, due, time, hidden:true}));
  cards.push({name:'期限不明', due:'', time:'', hidden:false});
  const items = cards.map(card => ({
    dataset:card, closest:() => card, querySelector:() => ({textContent:''})
  }));
  const empty = {};
  const root = {
    querySelectorAll:() => items,
    querySelector:selector => selector === '#due-empty' ? empty : {}
  };
  for (const [time, names] of [
    ['16:29', ['嘉島町','甲佐町','美里町']],
    ['16:30', ['嘉島町','美里町']],
    ['17:00', ['美里町']],
    ['23:59', ['美里町']]
  ]) {
    refreshDeadlines(root, new Date(day + 'T' + time + ':00+09:00'));
    const visible = cards.filter(card => !card.hidden);
    assert.deepEqual(visible.filter(card => card.due === day).map(card => card.name).sort(), names, time);
    assert.deepEqual([...new Set(visible.map(card => card.due))], [day,'2026-12-28','2027-02-26']);
    assert.equal(empty.hidden, true);
  }
  items.reverse();
  refreshDeadlines(root, new Date('2026-12-26T00:00:00+09:00'));
  assert.deepEqual([...new Set(cards.filter(c => !c.hidden).map(c => c.due))],
    ['2026-12-28','2027-02-26','2027-03-31']); // 八代市の自費解体の契約期限は2026年12月25日に2/28→8/31へ延長
  // すべての期限が過ぎた後（最も遅い八代市の自費解体 2027-09-30 の翌日）は空表示になる
  refreshDeadlines(root, new Date('2027-10-01T00:00:00+09:00'));
  assert.ok(cards.every(c => c.hidden));
  assert.equal(empty.hidden, false);
}

const snapshot = structuredClone(master);
assert.ok(reviewDemolition(master,new Map()).every(item => item.field === '取得失敗'));
const candidates = reviewDemolition(fixture,new Map([[misato.officialUrl,{
  ok:true,keyLines:['公費解体の申請期限は令和9年1月22日まで','受付場所：町役場新庁舎']
}]]));
assert.ok(candidates.some(item => item.before === '2027-01-15' && item.after === '2027-01-22'));
assert.ok(candidates.some(item => item.after.includes('新庁舎')));
assert.deepEqual(master,snapshot);
assert.deepEqual(render(master),render(snapshot));
const mixed = reviewDemolition(master,new Map([[utoUrl(), {ok:true,keyLines:[
  '受付期間：令和8年9月14日～令和8年12月28日 ※マニフェストE票',
  '公費解体の申請期間：令和8年9月14日～令和9年3月31日',
  '自費解体の契約期限は令和8年11月27日まで'
]}]]));
function utoUrl() {
  return master.municipalities.find(m => m.id === 'uto').officialUrl;
}
assert.ok(!mixed.some(item => item.municipality === '宇土市' && item.field === '期限' && item.after !== '判別不能'));
assert.doesNotMatch(html.split('<!-- 関連リンク')[1], /\d+月\d+日まで|\d+階.*受付/);

// 一時コピーで実際のビルドを2回実行し、手書き箇所への旧期限の残存も調べる。
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'demolition-check-'));
try {
  for (const file of ['tools/build-demolition.mjs', 'tools/demolition-procedures.mjs',
    'sources/official/topics/latest-topics.json', 'demolition.html', 'uto-support.html']) {
    const target = path.join(temp, file);
    fs.mkdirSync(path.dirname(target), {recursive:true});
    fs.copyFileSync(file, target);
  }
  fs.mkdirSync(path.join(temp,'data/generated'),{recursive:true});
  fs.writeFileSync(path.join(temp,'sources/demolition-data.json'),JSON.stringify(fixture));
  const build = () => {
    execFileSync(process.execPath,['tools/build-demolition.mjs'],{cwd:temp});
    return fs.readFileSync(path.join(temp,'demolition.html'),'utf8');
  };
  misato.procedures.public.deadline = oldDate;
  const save = () => fs.writeFileSync(path.join(temp,'sources/demolition-data.json'),JSON.stringify(fixture));
  save();
  assert.ok(build().includes('2027年1月8日'));
  misato.procedures.public.deadline = '2027-01-15';
  save();
  const rebuilt = build();
  assert.equal(build(), rebuilt);
  assert.equal(rebuilt.split('2027年1月15日').length - 1, 3);
  assert.doesNotMatch(rebuilt, /2027年1月8日/);
  assert.ok(rebuilt.includes('甲佐町水道管理センター'));
  const readUtoDeadlines = () => fs.readFileSync(path.join(temp, 'uto-support.html'), 'utf8')
    .split('<!-- UTO_DEADLINES_START -->')[1].split('<!-- UTO_DEADLINES_END -->')[0];
  const initial = readUtoDeadlines();
  assert.match(initial, /公費解体<\/strong>　2027年3月31日（水）までに申請/);
  assert.match(initial, /2026年11月27日.*書類がそろわなくても.*2026年12月28日.*不足書類は2027年2月26日/);
  fixture.municipalities.find(m => m.id === 'uto').procedures.public.deadline = '2027-04-01';
  save();
  build();
  assert.equal(readUtoDeadlines(), initial.replace('2027年3月31日（水）', '2027年4月1日（木）'));
} finally {
  fs.rmSync(temp,{recursive:true,force:true});
}

const townRow = name => comparisonRows.find(row => row.includes(`<b>${name}</b>`));
assert.match(townRow('嘉島町'), /事前予約.*2026年12月24日.*申請相談.*2026年12月25日/s);
assert.match(townRow('氷川町'), /氷川町役場2階 大会議室/);
assert.doesNotMatch(html, /竜北体育センター|菊陽町役場 2階 環境防災課/);
assert.match(townRow('菊陽町'), /2026年12月28日.*環境生活課.*096-232-2114.*不足書類提出.*2027年2月26日/s);
assert.match(townRow('益城町'), /1次調査結果の発行日から30日後のいずれか遅い日まで/);
assert.equal(townRow('益城町').split('data-due="2026-11-30"').length, 2);
assert.match(kosaRow, /2026年12月25日（金） 16:30まで/);

for (const [page, count] of [[ukiHtml, 1], [html, 2]]) {
  const warnings = page.match(/公費解体を装った振込要求に注意[\s\S]*?<\/aside>/g) || [];
  assert.equal(warnings.length, count);
  for (const warning of warnings) {
    assert.ok(warning.includes('その場で契約・振込をせず'));
    assert.ok(warning.includes('href="tel:0964277533">0964-27-7533</a>'));
    assert.ok(warning.includes('https://www.city.uki.kumamoto.jp/toppage/important/2641256'));
  }
}

assert.ok(townRow('宇土市').includes('tel:0964276697'));
assert.ok(!townRow('宇土市').includes('tel:0964276647'));
const housingDesk = fs.readFileSync('uto-housing.html', 'utf8').split('id="counter"')[1].split('</section>')[0];
assert.ok(housingDesk.includes('復興支援室'));
assert.ok(housingDesk.includes('平日 9:00〜12:00／13:00〜16:00'));
assert.match(housingDesk, /公費解体.*?tel:0964276697">0964-27-6697.*?応急修理.*?tel:0964276647">0964-27-6647/);
