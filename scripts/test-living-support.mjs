import assert from 'node:assert/strict';
import fs from 'node:fs';

console.log('宇城市・氷川町・八代市・熊本市 暮らしの支援・補助金総合ガイドテスト開始');

// 1. 宇城市テスト
{
  console.log('--- 宇城市 (uki-living-support.html) ---');
  const html = fs.readFileSync('uki-living-support.html', 'utf8');
  const expectedCount = 57;
  assert.ok(html.includes('<title>宇城市：暮らしの支援・補助金 総合ガイド'), '宇城市：タイトルが正しくありません');
  assert.ok(html.includes('<meta name="description"'), '宇城市：descriptionがありません');

  const expectedCats = ['housing', 'childcare', 'health', 'senior', 'migration', 'business', 'disaster'];
  for (const cat of expectedCats) {
    assert.ok(html.includes(`id="sec-${cat}"`), `宇城市：カテゴリ ${cat} のセクションがありません`);
    assert.ok(html.includes(`data-cat="${cat}"`), `宇城市：カテゴリ ${cat} のdata-catがありません`);
  }

  const cardMatches = html.match(/class="uto-card"/g) || [];
  assert.equal(cardMatches.length, expectedCount, `宇城市：主要${expectedCount}制度のカードが存在しません（現在: ${cardMatches.length}件）`);

  assert.ok(html.includes('id="utoSimulator"'), '宇城市：シミュレーターコンポーネントがありません');
  assert.ok(html.includes('id="utoSimResetBtn"'), '宇城市：リセットボタンがありません');
  assert.ok(html.includes('data-preset="childcare"'), '宇城市：子育てプリセットがありません');
  assert.ok(html.includes('data-preset="senior"'), '宇城市：シニアプリセットがありません');
  assert.ok(html.includes('data-preset="housing"'), '宇城市：住まいプリセットがありません');
  assert.ok(html.includes('data-preset="newlywed"'), '宇城市：新婚プリセットがありません');
  assert.ok(html.includes('data-preset="disaster"'), '宇城市：被災プリセットがありません');
  assert.ok(html.includes('data-preset="business"'), '宇城市：事業プリセットがありません');

  assert.ok(html.includes('name="simLife"'), '宇城市：年代フィルタがありません');
  assert.ok(html.includes('name="simFamily"'), '宇城市：世帯フィルタがありません');
  assert.ok(html.includes('name="simHousing"'), '宇城市：住まいフィルタがありません');
  assert.ok(html.includes('name="simIncome"'), '宇城市：所得フィルタがありません');
  assert.ok(html.includes('name="simDisaster"'), '宇城市：被災フィルタがありません');
  assert.ok(html.includes('name="simWork"'), '宇城市：事業フィルタがありません');

  assert.ok(html.includes('class="card-hash-tag"'), '宇城市：ハッシュタグが表示されていません');
  assert.ok(html.includes('class="uto-badge-match"'), '宇城市：マッチバッジがありません');
  const iconMatches = html.match(/class="uto-card-icon"/g) || [];
  assert.equal(iconMatches.length, expectedCount, `宇城市：主要${expectedCount}制度にSVGアイコンがありません（現在: ${iconMatches.length}個）`);

  // 主要制度
  assert.ok(html.includes('宇城市こども医療費助成制度'), '宇城市：こども医療費助成がありません');
  assert.ok(html.includes('宇城市結婚新生活支援事業'), '宇城市：結婚新生活支援事業がありません');
  assert.ok(html.includes('戸建て木造住宅耐震改修等事業補助金'), '宇城市：耐震改修補助がありません');
  assert.ok(html.includes('宇城市の起業・創業支援（ビジネスサポートセンター）'), '宇城市：起業・創業支援がありません');
  assert.ok(html.includes('被災者支援のための無料相談会'), '宇城市：無料相談会がありません');
  assert.ok(html.includes('被災者生活再建支援金'), '宇城市：被災者生活再建支援金がありません');
  assert.ok(html.includes('被災者向け車両の無償貸出'), '宇城市：被災者向け車両の無償貸出がありません');
  assert.ok(html.includes('災害子ども教育支援事業（奨学金支援）') && html.includes('令和9年1月29日'), '宇城市：災害子ども教育支援事業（奨学金支援）と申請期限がありません');
  assert.ok(html.includes('https://www.city.uki.kumamoto.jp/toppage/important/2655208'), '宇城市：車両無償貸出の公式リンクがありません');

  assert.ok(html.includes('class="uto-sup-hero-inner"'), '宇城市：ヒーロー内の幅制限がありません');
  assert.ok(html.includes('class="uto-sup-shell"'), '宇城市：本文エリアの幅制限（uto-sup-shell）がありません');
  assert.ok(html.includes('src="assets/js/municipalities/uki-living-support.js'), '宇城市：JS読み込みがありません');
  assert.ok(html.includes('href="assets/css/municipalities/uki-living-support.css'), '宇城市：CSS読み込みがありません');
  assert.ok(fs.existsSync('assets/css/municipalities/uki-living-support.css'), '宇城市：CSSファイルがありません');
  assert.ok(fs.existsSync('assets/js/municipalities/uki-living-support.js'), '宇城市：JSファイルがありません');
  console.log('宇城市 テスト OK');
}

// 2. 氷川町テスト
{
  console.log('--- 氷川町 (hikawa-living-support.html) ---');
  const html = fs.readFileSync('hikawa-living-support.html', 'utf8');
  const expectedCount = 48;
  assert.ok(html.includes('<title>氷川町：暮らしの支援・補助金 総合ガイド'), '氷川町：タイトルが正しくありません');
  assert.ok(html.includes('<meta name="description"'), '氷川町：descriptionがありません');

  const expectedCats = ['housing', 'childcare', 'health', 'senior', 'migration', 'business', 'disaster'];
  for (const cat of expectedCats) {
    assert.ok(html.includes(`id="sec-${cat}"`), `氷川町：カテゴリ ${cat} のセクションがありません`);
    assert.ok(html.includes(`data-cat="${cat}"`), `氷川町：カテゴリ ${cat} のdata-catがありません`);
  }

  const cardMatches = html.match(/class="uto-card"/g) || [];
  assert.equal(cardMatches.length, expectedCount, `氷川町：主要${expectedCount}制度のカードが存在しません（現在: ${cardMatches.length}件）`);

  assert.ok(html.includes('id="utoSimulator"'), '氷川町：シミュレーターコンポーネントがありません');
  assert.ok(html.includes('id="utoSimResetBtn"'), '氷川町：リセットボタンがありません');
  assert.ok(html.includes('data-preset="childcare"'), '氷川町：子育てプリセットがありません');
  assert.ok(html.includes('data-preset="senior"'), '氷川町：シニアプリセットがありません');
  assert.ok(html.includes('data-preset="housing"'), '氷川町：住まいプリセットがありません');
  assert.ok(html.includes('data-preset="disaster"'), '氷川町：被災プリセットがありません');
  assert.ok(html.includes('data-preset="business"'), '氷川町：事業プリセットがありません');

  assert.ok(html.includes('class="card-hash-tag"'), '氷川町：ハッシュタグが表示されていません');
  assert.ok(html.includes('class="uto-badge-match"'), '氷川町：マッチバッジがありません');
  const iconMatches = html.match(/class="uto-card-icon"/g) || [];
  assert.equal(iconMatches.length, expectedCount, `氷川町：主要${expectedCount}制度にSVGアイコンがありません（現在: ${iconMatches.length}個）`);

  // 特有・主要制度
  assert.ok(html.includes('氷川町町内産畳表張替助成事業'), '氷川町：畳表張替助成事業がありません');
  assert.ok(html.includes('すこやか赤ちゃん出産祝金（町独自）'), '氷川町：出産祝金がありません');
  assert.ok(html.includes('氷川町こども医療費助成事業'), '氷川町：こども医療費助成がありません');
  assert.ok(html.includes('氷川町移住体験住宅（ひかわ暮らし体験）'), '氷川町：移住体験住宅がありません');
  assert.ok(html.includes('被災家屋等の公費解体・自費解体制度'), '氷川町：公費解体がありません');
  assert.ok(html.includes('住宅の応急修理制度（災害救助法）'), '氷川町：応急修理がありません');
  assert.ok(html.includes('中小企業資金繰り支援（利子補給補助金）'), '氷川町：利子補給がありません');

  assert.ok(html.includes('class="uto-sup-hero-inner"'), '氷川町：ヒーロー内の幅制限がありません');
  assert.ok(html.includes('class="uto-sup-shell"'), '氷川町：本文エリアの幅制限（uto-sup-shell）がありません');
  assert.ok(html.includes('src="assets/js/municipalities/hikawa-living-support.js'), '氷川町：JS読み込みがありません');
  assert.ok(html.includes('href="assets/css/municipalities/hikawa-living-support.css'), '氷川町：CSS読み込みがありません');
  assert.ok(fs.existsSync('assets/css/municipalities/hikawa-living-support.css'), '氷川町：CSSファイルがありません');
  assert.ok(fs.existsSync('assets/js/municipalities/hikawa-living-support.js'), '氷川町：JSファイルがありません');
  console.log('氷川町 テスト OK');
}

// 3. 八代市テスト
{
  console.log('--- 八代市 (yatsushiro-living-support.html) ---');
  const html = fs.readFileSync('yatsushiro-living-support.html', 'utf8');
  const expectedCount = 49;
  assert.ok(html.includes('<title>八代市：暮らしの支援・補助金 総合ガイド'), '八代市：タイトルが正しくありません');
  assert.ok(html.includes('<meta name="description"'), '八代市：descriptionがありません');

  const expectedCats = ['housing', 'childcare', 'health', 'senior', 'migration', 'business', 'disaster'];
  for (const cat of expectedCats) {
    assert.ok(html.includes(`id="sec-${cat}"`), `八代市：カテゴリ ${cat} のセクションがありません`);
    assert.ok(html.includes(`data-cat="${cat}"`), `八代市：カテゴリ ${cat} のdata-catがありません`);
  }

  const cardMatches = html.match(/class="uto-card"/g) || [];
  assert.equal(cardMatches.length, expectedCount, `八代市：主要${expectedCount}制度のカードが存在しません（現在: ${cardMatches.length}件）`);

  assert.ok(html.includes('id="utoSimulator"'), '八代市：シミュレーターコンポーネントがありません');
  assert.ok(html.includes('id="utoSimResetBtn"'), '八代市：リセットボタンがありません');
  assert.ok(html.includes('data-preset="childcare"'), '八代市：子育てプリセットがありません');
  assert.ok(html.includes('data-preset="senior"'), '八代市：シニアプリセットがありません');
  assert.ok(html.includes('data-preset="housing"'), '八代市：住まいプリセットがありません');
  assert.ok(html.includes('data-preset="disaster"'), '八代市：被災プリセットがありません');
  assert.ok(html.includes('data-preset="business"'), '八代市：事業プリセットがありません');

  assert.ok(html.includes('class="card-hash-tag"'), '八代市：ハッシュタグが表示されていません');
  assert.ok(html.includes('class="uto-badge-match"'), '八代市：マッチバッジがありません');
  const iconMatches = html.match(/class="uto-card-icon"/g) || [];
  assert.equal(iconMatches.length, expectedCount, `八代市：主要${expectedCount}制度にSVGアイコンがありません（現在: ${iconMatches.length}個）`);

  // 主要・特有制度
  assert.ok(html.includes('保育料完全無償化（0〜5歳児）'), '八代市：0〜5歳保育料完全無償化がありません');
  assert.ok(html.includes('八代市こども医療費助成事業（高校生まで全額助成）'), '八代市：こども医療費助成がありません');
  assert.ok(html.includes('八代市出産祝金（市独自）'), '八代市：出産祝金がありません');
  assert.ok(html.includes('八代産材利用促進事業補助金'), '八代市：八代産材補助がありません');
  assert.ok(html.includes('八代市創業支援事業補助金'), '八代市：創業支援補助がありません');
  assert.ok(html.includes('八代市 被災者応援ガイドブック（現行版案内）'), '八代市：被災者応援ガイド現行版案内がありません');
  assert.ok(html.includes('住宅用太陽光発電システム・蓄電池設置補助金'), '八代市：太陽光・蓄電池設置補助金がありません');
  assert.ok(html.includes('https://www.city.yatsushiro.lg.jp/kiji00325924/index.html'), '八代市：太陽光・蓄電池補助金の公式リンクがありません');
  assert.ok(html.includes('令和8年12月23日時点の「被災者応援ガイドブック第12版」'), '八代市：被災者応援ガイド第12版の現行表記がありません');
  assert.ok(html.includes('セーフティネット保証4号（中小企業支援）'), '八代市：セーフティネット4号がありません');

  assert.ok(html.includes('class="uto-sup-hero-inner"'), '八代市：ヒーロー内の幅制限がありません');
  assert.ok(html.includes('class="uto-sup-shell"'), '八代市：本文エリアの幅制限（uto-sup-shell）がありません');
  assert.ok(html.includes('src="assets/js/municipalities/yatsushiro-living-support.js'), '八代市：JS読み込みがありません');
  assert.ok(html.includes('href="assets/css/municipalities/yatsushiro-living-support.css'), '八代市：CSS読み込みがありません');
  assert.ok(fs.existsSync('assets/css/municipalities/yatsushiro-living-support.css'), '八代市：CSSファイルがありません');
  assert.ok(fs.existsSync('assets/js/municipalities/yatsushiro-living-support.js'), '八代市：JSファイルがありません');
  console.log('八代市 テスト OK');
}

// 4. 熊本市テスト
{
  console.log('--- 熊本市 (kumamoto-living-support.html) ---');
  const html = fs.readFileSync('kumamoto-living-support.html', 'utf8');
  const expectedCount = 106;
  assert.ok(html.includes('<title>熊本市：暮らしの支援・補助金 総合ガイド'), '熊本市：タイトルが正しくありません');
  assert.ok(html.includes('<meta name="description"'), '熊本市：descriptionがありません');

  const expectedCats = ['housing', 'childcare', 'health', 'senior', 'migration', 'business', 'disaster'];
  for (const cat of expectedCats) {
    assert.ok(html.includes(`id="sec-${cat}"`), `熊本市：カテゴリ ${cat} のセクションがありません`);
    assert.ok(html.includes(`data-cat="${cat}"`), `熊本市：カテゴリ ${cat} のdata-catがありません`);
  }

  const cardMatches = html.match(/class="uto-card"/g) || [];
  assert.equal(cardMatches.length, expectedCount, `熊本市：主要${expectedCount}制度のカードが存在しません（現在: ${cardMatches.length}件）`);

  assert.ok(html.includes('id="utoSimulator"'), '熊本市：シミュレーターコンポーネントがありません');
  assert.ok(html.includes('id="utoSimResetBtn"'), '熊本市：リセットボタンがありません');
  for (const preset of ['childcare', 'senior', 'housing', 'disaster', 'business']) {
    assert.ok(html.includes(`data-preset="${preset}"`), `熊本市：${preset}プリセットがありません`);
  }

  assert.ok(html.includes('class="card-hash-tag"'), '熊本市：ハッシュタグが表示されていません');
  assert.ok(html.includes('class="uto-badge-match"'), '熊本市：マッチバッジがありません');
  const iconMatches = html.match(/class="uto-card-icon"/g) || [];
  assert.equal(iconMatches.length, expectedCount, `熊本市：主要${expectedCount}制度にSVGアイコンがありません（現在: ${iconMatches.length}個）`);

  // 政令市ならではの窓口案内と、主要制度
  assert.ok(html.includes('区役所'), '熊本市：区役所の窓口案内がありません');
  assert.ok(html.includes('こども医療費助成（ひまわりカード）'), '熊本市：こども医療費助成がありません');
  assert.ok(html.includes('被災者生活再建支援金'), '熊本市：被災者生活再建支援金がありません');
  assert.ok(html.includes('住宅の応急修理（災害救助法）'), '熊本市：応急修理がありません');
  assert.ok(html.includes('くらし再建包括支援金') && html.includes('令和9年3月31日（水）'), '熊本市：くらし再建包括支援金と申請期限がありません');
  assert.ok(html.includes('おでかけICカード'), '熊本市：おでかけICカードがありません');
  assert.ok(html.includes('kumamoto-support.html'), '熊本市：被災者支援制度ガイドへの導線がありません');
  // 第10版で終了した制度を、利用できる制度のように見せない（バッジ・タグに受付終了）
  for (const [title, badge] of [['被災者のための無料入浴サービス', '受付終了（第10版で掲載終了）'], ['被災者への宿泊支援事業', '受付終了（9/25）']]) {
    const card = html.match(new RegExp(`<article class="uto-card"(?:(?!</article>)[\\s\\S])*<h3>${title}</h3>[\\s\\S]*?</article>`))?.[0];
    assert.ok(card, `熊本市：${title} のカードがありません`);
    assert.ok(card.includes(`<span class="uto-badge-feature">${badge}</span>`) && card.includes('#受付終了'), `熊本市：${title} に受付終了の表示がありません`);
  }

  assert.ok(html.includes('class="uto-sup-hero-inner"'), '熊本市：ヒーロー内の幅制限がありません');
  assert.ok(html.includes('class="uto-sup-shell"'), '熊本市：本文エリアの幅制限（uto-sup-shell）がありません');
  assert.ok(html.includes('src="assets/js/municipalities/kumamoto-living-support.js'), '熊本市：JS読み込みがありません');
  assert.ok(html.includes('href="assets/css/municipalities/kumamoto-living-support.css'), '熊本市：CSS読み込みがありません');
  assert.ok(fs.existsSync('assets/css/municipalities/kumamoto-living-support.css'), '熊本市：CSSファイルがありません');
  assert.ok(fs.existsSync('assets/js/municipalities/kumamoto-living-support.js'), '熊本市：JSファイルがありません');
  console.log('熊本市 テスト OK');
}

// 件数表記の一致：カードを足したのに「主要N制度」やセクション件数、
// 災害サマリー（disaster.html）のバッジだけ古いまま、を防ぐ（熊本市で104/105のずれがあった）。
{
  const disasterHtml = fs.readFileSync('disaster.html', 'utf8');
  for (const file of ['uto-support.html', 'uki-living-support.html', 'hikawa-living-support.html', 'yatsushiro-living-support.html', 'kumamoto-living-support.html']) {
    const html = fs.readFileSync(file, 'utf8');
    const cards = (html.match(/class="uto-card"/g) || []).length;
    const claims = [...html.matchAll(/主要(\d+)制度/g)].map(m => Number(m[1]));
    assert.ok(claims.length > 0, `${file}：「主要N制度」の表記がありません`);
    assert.deepEqual([...new Set(claims)], [cards], `${file}：「主要N制度」の表記（${[...new Set(claims)].join('・')}）がカード数 ${cards} と一致しません`);
    const shown = html.match(/表示中：(\d+)件/);
    if (shown) assert.equal(Number(shown[1]), cards, `${file}：表示中の件数がカード数 ${cards} と一致しません`);
    const sectionTotal = [...html.matchAll(/class="sec-count">（(\d+)件）/g)].reduce((sum, m) => sum + Number(m[1]), 0);
    if (sectionTotal) assert.equal(sectionTotal, cards, `${file}：セクション件数の合計 ${sectionTotal} がカード数 ${cards} と一致しません`);
    const card = disasterHtml.split('<article class="muni-portal-card">').find(block => block.includes(`class="muni-btn primary" href="${file}"`));
    assert.ok(card, `disaster.html：${file} への入口カードがありません`);
    assert.ok(card.includes(`主要${cards}制度`), `disaster.html：${file} のバッジ件数がカード数 ${cards} と一致しません`);
  }
  console.log('件数表記（ヒーロー・表示件数・セクション合計・災害サマリーのバッジ）一致 OK');
}

console.log('=== 全自治体 暮らしの支援・補助金総合ガイドテスト 全て合格 ===');
