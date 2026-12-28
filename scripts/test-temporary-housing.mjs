import assert from 'node:assert/strict';
import fs from 'node:fs';

console.log('仮設住宅・みなし仮設ガイド テスト開始');

const html = fs.readFileSync('temporary-housing.html', 'utf8');

assert.ok(html.includes('<!-- HOUSING_UPDATES_START -->'), '仮設住宅の自動更新マーカーがありません');
assert.ok(html.includes('<!-- HOUSING_UPDATES_END -->'), '仮設住宅の自動更新終了マーカーがありません');
assert.ok(html.includes('自治体公式発表 連動更新中'), '自動収集連動バッジがありません');
assert.ok(html.includes('自治体公式 仮設住宅・みなし仮設の最新募集・公表タイムライン'), '新着タイムライン見出しがありません');
assert.ok(html.includes('portal-updates-shell'), '公式タイムラインシェルがありません');
assert.ok(html.includes('href="#housing-official-updates"'), '最新発表へのジャンプリンクがありません');

const progress = JSON.parse(fs.readFileSync('sources/temporary-housing-progress.json', 'utf8'));
for (const municipality of progress.municipalities) {
  const sum = sites => sites.reduce((total, [, units]) => total + units, 0);
  const completed = municipality.sites.filter(([, , , , status]) => status.endsWith('完成'));
  assert.equal(sum(municipality.sites), municipality.units, municipality.name + 'の整備戸数');
  assert.equal(sum(completed), municipality.completedUnits, municipality.name + 'の完成戸数');
  assert.ok(html.includes('id="progress-' + municipality.id + '"'));
}
const districtsOf = sites => new Set(sites.map(([name]) => name.split(' ')[0])).size;
for (const municipality of progress.municipalities) {
  assert.equal(districtsOf(municipality.sites), municipality.districts, municipality.name + 'の団地数');
  // 県の集計は、第1期だけ完成した団地も完成団地に数える
  assert.equal(districtsOf(municipality.sites.filter(([, , , , status]) => status.endsWith('完成'))), municipality.completedDistricts, municipality.name + 'の完成団地数');
}
const block = html.split('<!-- HOUSING_PROGRESS_START -->')[1].split('<!-- HOUSING_PROGRESS_END -->')[0];
assert.ok(block.includes(progress.source), '団地別進捗の出典がありません');
assert.ok(!block.includes('博物館ネットワークセンター'), '豊福仮設団地の旧表示が団地別一覧に残っています');
// 現況の出典・見出しの日付は、すべて正本の資料にそろえる（手書き部分の更新漏れを防ぐ）
const [, asOfMonth, asOfDay] = progress.asOf.split('-').map(Number);
assert.ok(html.includes(`<b>${asOfMonth}月${asOfDay}日の県資料で確認した主な動き</b>`), '「主な動き」の日付が県資料とそろっていません');
assert.ok(html.split('PRIMARY SOURCES')[1].includes(progress.source), '「確認した一次情報」の県資料が古いままです');
assert.ok(block.includes('完成戸数は、建物ができた戸数です。') && html.includes('実際に入居している戸数で'), '完成・募集・入居の戸数の区別がありません');
// 氷川町ガイドの団地一覧も、同じ正本の戸数・入居日とそろえる
const hikawa = progress.municipalities.find(({ id }) => id === 'hikawa');
const hikawaCard = fs.readFileSync('hikawa-support.html', 'utf8').split('data-deadline-ref="temp-built:hikawa"')[1].split('</article>')[0];
const hikawaRows = [...hikawaCard.matchAll(/<tr><td>[\s\S]*?<\/tr>/g)].map(([row]) => row);
assert.equal(hikawaRows.length, hikawa.sites.length, '氷川町ガイドの団地数');
hikawa.sites.forEach(([name, units, , entry, status], index) => {
  const [site] = name.split(' ');
  const text = entry + (status.endsWith('完成') ? '入居開始' : '予定');
  assert.ok(hikawaRows[index].includes(site + '仮設団地') && hikawaRows[index].includes(`<td>${units}戸</td><td>${text}</td>`), `氷川町ガイドの${name}が県資料とそろっていません`);
});
assert.ok(hikawaCard.includes(progress.source) && hikawaCard.includes(`${hikawa.units}戸で、${hikawa.completedUnits}戸が完成`), '氷川町ガイドの合計戸数・出典');
assert.ok(html.includes('過去の工程表（10月15日時点）'), '10月15日時点の履歴表がありません');
assert.ok(!html.includes('仮設施設整備支援事業'), '仮設店舗の募集が住宅の一覧に混入しています');

console.log('仮設住宅・みなし仮設ガイド テスト OK');

const application = /<article class="uto-application" id="uto-application-4"[^>]*>[\s\S]*?<\/article>/g;
const cards = html.split('id="applications"')[1].split('</section>')[0].match(application);
assert.equal(cards?.length, 1);
assert.deepEqual(fs.readFileSync('uto-housing.html', 'utf8').match(application), cards);
for (const term of ['浦田仮設団地1戸', '高柳仮設団地4戸', '2027年1月8日（金）必着',
  '12月28日（月）', '1月4日（月）〜8日（金）', '宇土市役所2階 都市整備課', 'tel:0964273332',
  '優先順位', '入居申請書（PDF）', '募集要項（PDF）', '/1007/16820.html']) {
  assert.ok(cards[0].includes(term), term);
}
