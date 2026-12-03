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
assert.ok(html.includes(progress.source), '団地別進捗の出典がありません');
assert.ok(!html.includes('仮設施設整備支援事業'), '仮設店舗の募集が住宅の一覧に混入しています');

console.log('仮設住宅・みなし仮設ガイド テスト OK');
