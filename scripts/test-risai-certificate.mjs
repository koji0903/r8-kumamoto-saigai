import assert from 'node:assert/strict';
import fs from 'node:fs';

console.log('り災証明書ガイド テスト開始');

const html = fs.readFileSync('risai-certificate.html', 'utf8');

assert.ok(html.includes('<!-- RISAI_ALERT_START -->'), 'り災証明書の期限アラートマーカーがありません');
assert.ok(html.includes('<!-- RISAI_ALERT_END -->'), 'り災証明書の期限アラート終了マーカーがありません');
assert.ok(html.includes('<!-- RISAI_UPDATES_START -->'), 'り災証明書の最新発表マーカーがありません');
assert.ok(html.includes('<!-- RISAI_UPDATES_END -->'), 'り災証明書の最新発表終了マーカーがありません');
assert.ok(html.includes('<!-- RISAI_CONFIRMED_DATE_START -->'), '確認日マーカーがありません');
assert.ok(html.includes('自治体公式発表 連動更新中'), '自動収集連動バッジがありません');
assert.ok(html.includes('益城町'), '益城町の期限注意がありません');
assert.ok(html.includes('八代市'), '八代市の申請終了注意がありません');
assert.ok(html.includes('2026年12月から窓口受付は平日のみ'), '宇城市の11月20日更新の受付条件がありません');
assert.ok(html.includes('href="#risai-official-updates"'), '最新発表へのジャンプリンクがありません');

// 2026年12月27日の訂正：八代市は受付中（市公式 kiji00326836）。「受付終了」の案内に戻らないようにする。
const data = JSON.parse(fs.readFileSync('sources/risai-certificate-data.json', 'utf8'));
const yatsushiro = html.match(/<article class="risai-status-card" data-risai-muni="八代市"[\s\S]*?<\/article>/)?.[0] ?? '';
assert.match(yatsushiro, /data-reception="open"/, '八代市のり災証明が受付中になっていません');
assert.match(yatsushiro, /2027年1月29日（金）16時まで/, '八代市の窓口の期限がありません');
assert.match(yatsushiro, /2027年1月31日（日）16時まで/, '八代市のオンラインの期限がありません');
assert.match(yatsushiro, /訂正（2026年12月27日）/, '八代市の訂正の表示がありません');
for (const row of data.alerts) {
  assert.match(row.checked ?? '', /^\d{4}-\d{2}-\d{2}$/, `${row.muni}: 確認日がありません`);
  assert.match(row.url ?? '', /^https:\/\//, `${row.muni}: 公式URLがありません`);
}
assert.ok(html.indexOf('id="risai-status"') < html.indexOf('class="risai-quick'), '受付状況の欄がページの先頭（最初の画面の直後）にありません');

console.log('り災証明書ガイド テスト OK');
