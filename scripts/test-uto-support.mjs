import assert from 'node:assert/strict';
import fs from 'node:fs';

console.log('宇土市 暮らしの支援・補助金総合ガイドテスト開始');

const html = fs.readFileSync('uto-support.html', 'utf8');
const expectedCardCount = 72;
assert.ok(html.includes('<title>宇土市：暮らしの支援・補助金 総合ガイド'), 'タイトルが正しくありません');
assert.ok(html.includes('<meta name="description"'), 'descriptionがありません');

// カテゴリセクションの確認
const expectedCats = ['housing', 'childcare', 'health', 'senior', 'community', 'business', 'disaster'];
for (const cat of expectedCats) {
  assert.ok(html.includes(`id="sec-${cat}"`), `カテゴリ ${cat} のセクションがありません`);
  assert.ok(html.includes(`data-cat="${cat}"`), `カテゴリ ${cat} のdata-catがありません`);
}

// 制度カードの件数確認
const cardMatches = html.match(/class="uto-card"/g) || [];
assert.equal(cardMatches.length, expectedCardCount, `主要${expectedCardCount}制度のカードが存在しません（現在: ${cardMatches.length}件）`);

// シミュレーター要素の確認
assert.ok(html.includes('id="utoSimulator"'), 'シミュレーターコンポーネントがありません');
assert.ok(html.includes('id="utoSimResetBtn"'), 'リセットボタンがありません');
assert.ok(html.includes('data-preset="childcare"'), '子育てプリセットボタンがありません');
assert.ok(html.includes('data-preset="senior"'), 'シニアプリセットボタンがありません');
assert.ok(html.includes('data-preset="housing"'), '住まいプリセットボタンがありません');
assert.ok(html.includes('data-preset="newlywed"'), '新婚プリセットボタンがありません');
assert.ok(html.includes('data-preset="disaster"'), '被災プリセットボタンがありません');
assert.ok(html.includes('data-preset="business"'), '事業プリセットボタンがありません');

// 詳細ファセットチェックボックスの確認
assert.ok(html.includes('name="simLife"'), '年代フィルタがありません');
assert.ok(html.includes('name="simFamily"'), '世帯フィルタがありません');
assert.ok(html.includes('name="simHousing"'), '住まいフィルタがありません');
assert.ok(html.includes('name="simIncome"'), '所得フィルタがありません');
assert.ok(html.includes('name="simDisaster"'), '被災フィルタがありません');
assert.ok(html.includes('name="simWork"'), '事業フィルタがありません');

// カード属性の確認
assert.ok(html.includes('data-life="'), 'data-life属性がカードに付与されていません');
assert.ok(html.includes('data-family="'), 'data-family属性がカードに付与されていません');
assert.ok(html.includes('data-housing="'), 'data-housing属性がカードに付与されていません');
assert.ok(html.includes('data-income="'), 'data-income属性がカードに付与されていません');
assert.ok(html.includes('data-disaster="'), 'data-disaster属性がカードに付与されていません');
assert.ok(html.includes('data-work="'), 'data-work属性がカードに付与されていません');
assert.ok(html.includes('class="card-hash-tag"'), 'ハッシュタグが表示されていません');
assert.ok(html.includes('class="uto-badge-match"'), 'マッチバッジがありません');

// 主要制度の確認
assert.ok(html.includes('宇土市住宅リフォーム助成事業'), '住宅リフォーム助成事業がありません');
assert.ok(html.includes('宇土市結婚新生活支援事業'), '結婚新生活支援事業がありません');
assert.ok(html.includes('戸建て木造住宅耐震改修等事業補助金'), '木造耐震改修補助がありません');
assert.ok(html.includes('宇土市創業支援事業補助金'), '創業支援事業補助金がありません');
assert.ok(html.includes('宇土市子ども医療費助成'), '子ども医療費助成がありません');
assert.ok(html.includes('妊婦のための支援給付制度'), '妊婦支援給付がありません');
assert.ok(html.includes('宇土市在宅高齢者介護手当'), '在宅高齢者介護手当がありません');
assert.ok(html.includes('宇土市重度心身障害者医療費助成'), '重度心身障害者医療費助成がありません');
assert.ok(html.includes('住宅の応急修理制度（災害救助法）'), '応急修理制度がありません');
assert.ok(html.includes('被災者生活再建支援金'), '被災者生活再建支援金がありません');
assert.ok(html.includes('宇土市中小企業等利子補給金'), '中小企業等利子補給金がありません');

// 連絡先・電話番号の確認
assert.ok(html.includes('tel:0964273328'), '商工振興係の電話番号がありません');
assert.ok(html.includes('tel:0964273332'), '建築住宅係の電話番号がありません');
assert.ok(html.includes('tel:0964274106'), '定住移住推進係の電話番号がありません');
assert.ok(html.includes('tel:0964273337'), '子育て給付係の電話番号がありません');
assert.ok(html.includes('tel:0964221111'), '市役所代表の電話番号がありません');

// 公式リンクの確認
assert.ok(html.includes('https://www.city.uto.lg.jp/article/view/1007/12355.html'), 'リフォーム助成の公式URLがありません');
assert.ok(html.includes('https://www.city.uto.lg.jp/article/view/1609/8791.html'), '結婚新生活の公式URLがありません');
assert.ok(html.includes('https://www.city.uto.lg.jp/article/view/1032/16137.html'), 'まちづくりハンドブックの公式URLがありません');
assert.ok(!html.includes('/article/view/1017/14818.html'), '旧健康情報URLが残っています');
assert.ok(!html.includes('/article/view/1018/14818.html'), '旧子育て情報URLが残っています');
assert.ok(!html.includes('/article/view/1005/11993.html'), '旧結婚支援URLが残っています');
assert.ok(!html.includes('全53制度'), '旧制度件数の表記が残っています');
assert.ok(html.includes('上限13万5,000円'), '耐震診断の補助上限が正しくありません');
assert.ok(html.includes('最大157万5,000円'), '耐震改修等の補助上限が正しくありません');
assert.ok(html.includes('1世帯75万7,000円以内'), '応急修理の限度額が正しくありません');
assert.ok(html.includes('本人負担額の2/3を助成'), 'ひとり親家庭等医療費助成の割合が正しくありません');

// 幅制限レイアウトシェルの確認
assert.ok(html.includes('class="uto-sup-hero-inner"'), 'ヒーロー内の幅制限（uto-sup-hero-inner）がありません');
assert.ok(html.includes('class="uto-sup-shell"'), '本文エリアの幅制限（uto-sup-shell）がありません');

// カード内SVGイラストアイコンの確認
const iconBoxMatches = html.match(/class="uto-card-icon-box"/g) || [];
assert.equal(iconBoxMatches.length, expectedCardCount, `主要${expectedCardCount}制度にSVGイラストボックスがありません（現在: ${iconBoxMatches.length}個）`);
const iconSvgMatches = html.match(/class="uto-card-icon"/g) || [];
assert.equal(iconSvgMatches.length, expectedCardCount, `主要${expectedCardCount}制度にSVGイラストアイコンがありません（現在: ${iconSvgMatches.length}個）`);

// スクリプトとCSSの読み込み
assert.ok(html.includes('src="assets/js/municipalities/uto-support.js'), 'uto-support.jsが読み込まれていません');
assert.ok(html.includes('href="assets/css/municipalities/uto-support.css'), 'uto-support.cssが読み込まれていません');
assert.ok(fs.existsSync('assets/css/municipalities/uto-support.css'), 'uto-support.cssが存在しません');
assert.ok(fs.existsSync('assets/js/municipalities/uto-support.js'), 'uto-support.jsが存在しません');

// 市民目線改善UI要素・最新情報の検証
assert.ok(html.includes('id="utoSupQuickTags"'), 'クイックタグコンテナがありません');
assert.ok(html.includes('class="quick-tag-chip"'), 'クイックタグチップがありません');
assert.ok(html.includes('id="utoSupSearchClear"'), '検索クリアボタンがありません');
assert.ok(html.includes('class="uto-sup-map-banner"'), '公的施設マップ連携バナーがありません');
assert.ok(html.includes('uto-public-services.html'), '公的施設マップへのリンクがありません');
assert.ok(html.includes('宇土市地域支え合いセンター'), '地域支え合いセンターの記載がありません');
assert.ok(html.includes('2026年10月27日'), '最新確認日が反映されていません');

console.log(`宇土市 暮らしの支援・補助金総合ガイドテスト OK（主要${cardMatches.length}制度・シミュレーター・クイックタグ・公的施設マップ連携・最新化検証完了）`);
