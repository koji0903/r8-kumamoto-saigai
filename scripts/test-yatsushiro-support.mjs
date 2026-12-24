import assert from 'node:assert/strict';
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../yatsushiro-support.html', import.meta.url), 'utf8');
const js = fs.readFileSync(new URL('../assets/js/municipalities/yatsushiro-support.js', import.meta.url), 'utf8');

const cards = [...html.matchAll(/<article data-category=/g)].length;
const items = [...html.matchAll(/<li><b>/g)].length;
const detailCards = [...html.matchAll(/<details(?: open)?>/g)].length;

assert.equal(cards, 7, '7分野で整理してください');
assert.equal(items, 62, '第12版の全62制度を掲載してください');
assert.equal(detailCards, 15, '条件の多い主要制度を15カードで詳しく説明してください');

const currentOfficialUrl = 'https://www.city.yatsushiro.lg.jp/kiji00326858/';
const sourcePageLinks = [...html.matchAll(/<li><b><a href="https:\/\/www\.city\.yatsushiro\.lg\.jp\/kiji00326858\/"/g)];
const currentPdfUrl = 'https://www.city.yatsushiro.lg.jp/kiji00326858/3_26858_163763_up_1wcqq6vs.pdf';
const pdfLinks = [...html.matchAll(/<li><b><a href="https:\/\/www\.city\.yatsushiro\.lg\.jp\/kiji00326858\/3_26858_163763_up_1wcqq6vs\.pdf#page=/g)];
assert.equal(pdfLinks.length, 62, '全62制度から公式第12版PDFの該当ページへリンクしてください');
// 版が上がったPDFは八代市が削除するため、古い直リンクを残さない
for (const retired of ['161072_up_eh14ogek.pdf', '3_26858_162529_up_cabdrsb4.pdf', '3_26858_163341_up_oheqbe0a.pdf']) {
  assert.ok(!html.includes(retired), `公開終了したPDF（${retired}）への直リンクを掲載しないでください`);
}
assert.ok(html.includes(currentOfficialUrl), '八代市の現在有効な公式掲載ページが必要です');
assert.ok(html.includes(currentPdfUrl), '八代市公式第12版PDFが必要です');
assert.ok(html.includes('第12版・全62制度'), '本ページが第12版全62制度である旨が必要です');
// 第12版で新たに掲載された3制度（給水支援・軽トラック貸出・水質検査補助）
for (const added of ['八代青年会議所による生活用水の給水支援', '軽トラック貸出サービス', '水質検査の補助']) {
  assert.ok(html.includes(added), `第12版の新規制度「${added}」の掲載が必要です`);
}
// 第11版で新たに掲載された制度・掲載を追加した制度
for (const added of ['くらしとお金の無料相談会', '旅券(パスポート)の交付手数料の免除', '災害義援金の配分(第2次配分)']) {
  assert.ok(html.includes(added), `第11版の制度「${added}」の掲載が必要です`);
}
// 第11版で掲載がなくなった制度を制度一覧に残さない（変更点での経緯説明は残してよい）
const catalogNames = [...html.matchAll(/<li><b><a href="https:\/\/www\.city\.yatsushiro\.lg\.jp\/kiji00326858\/[^"]*"[^>]*>([^<]*)/g)].map(match => match[1]);
for (const removed of ['自宅敷地内への建設型応急住宅', '商店街にぎわい創出事業(被災商店街等再建支援事業)']) {
  assert.ok(!catalogNames.some(name => name.includes(removed)), `第11版に掲載のない「${removed}」を制度一覧に残さないでください`);
}
assert.ok(html.includes('第11版で掲載がなくなった制度'), '第11版で掲載がなくなった制度の経緯説明が必要です');

for (const value of [
  '2026年12月23日現在',
  '第12版',
  '12月15日',
  '11月30日',
  '12月27日',
  'くまもと事業者再出発支援補助金',
  '小規模事業者持続化補助金',
  '利子補給',
  '就学援助',
  '被災住宅相談会',
  '建物の解体・撤去',
  '公費解体',
  '営農再開ワンストップ窓口',
  '要配慮世帯への給水支援',
  '令和8年熊本地震緊急支援資金制度',
  '産業雇用安定助成金',
  '商店街にぎわい創出事業',
  '最大75万7千円',
  '最大36万7千円',
  '5万6,400円',
  '300万円',
  '3億円',
  '単身 5.5万円',
  '5人以上 13万円',
  '2027年8月27日',
  '2029年8月27日',
  '33-8722',
  '33-4401',
  '33-4122',
  '37-7550',
  '活用できる方',
  '制度の内容',
  '注意事項',
  '2027年2月利用分まで',
  '大家・所有者は対象外',
  '食費・居住費、差額ベッド代',
  '仲介手数料・保険料は遡及されません',
  '給付ではなく返済が必要',
  '申請不要です'
]) {
  assert.ok(html.includes(value), `重要情報がありません: ${value}`);
}

for (const value of ['name="damage"', 'name="condition"', 'aria-live="polite"', 'type="search"']) {
  assert.ok(html.includes(value), `UI要件がありません: ${value}`);
}

for (const value of ['damage===\'middle\'', 'getAll(\'condition\')']) {
  assert.ok(js.includes(value), `判定ロジックがありません: ${value}`);
}

assert.ok(html.includes('申請・契約・解体・修理代の支払い前'), '公式確認の注意がありません');

const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.match(appJs, /"八代市":\{support:\[\["yatsushiro-support\.html"/, 'app.js の八代市サポートメニューに登録してください');

const hqYatsushiro = fs.readFileSync(new URL('../hq-yatsushiro.html', import.meta.url), 'utf8');
assert.ok(hqYatsushiro.includes('yatsushiro-support.html'), 'hq-yatsushiro.html からの導線が必要です');

const thHtml = fs.readFileSync(new URL('../temporary-housing.html', import.meta.url), 'utf8');
assert.ok(thHtml.includes('yatsushiro-support.html'), 'temporary-housing.html からの導線が必要です');

assert.ok(html.includes('municipalities.html?name=八代市'), '八代市総合ダッシュボードへの導線が必要です');

const summary = fs.readFileSync(new URL('../priority-support-summary.html', import.meta.url), 'utf8');
for (const page of [html, summary]) {
  assert.doesNotMatch(page, /市内3仮置場|八代市は12月末|鏡支所で12月末/);
  assert.ok(page.includes('2026年12月28日（月）まで。水処理センター西側と鏡支所の2か所'));
  assert.ok(page.includes('2027年1月4日（月）以降は水処理センター西側のみで、公費解体に伴う片付けごみに限ります。公費解体撤去に関する申請書の写し'));
}
assert.ok(summary.includes('yatsushiro-support.html#waste') && html.includes('id="waste"'));
assert.ok(html.includes('住民からの新規支援依頼は2027年1月8日（金）までです。ボランティア活動の終了日ではありません'));
assert.ok(html.includes('要望調査は12月28日までです。'));
assert.ok(html.includes('事業の申請期限は2027年2月26日（金）まで延長'));
assert.ok(html.includes('tel:0965338773">個別給水 0965-33-8773'));
assert.ok(html.includes('八代市環境課（<a href="tel:0965338773">0965-33-8773'));
for (const source of ['kiji00324627', 'R08_saigai_vc_needs_kigen.html', 'kiji00327090', 'kiji00327288']) {
  assert.ok(html.includes(source), source);
}

console.log(`八代市 被災者応援ガイド: ${items}制度 / ${cards}分野  / 詳細${detailCards}制度・金額・期限・条件・注意事項・窓口・一次資料・判定UI・自治体ナビ導線 OK`);
