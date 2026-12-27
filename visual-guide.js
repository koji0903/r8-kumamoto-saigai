/* 見出しに、内容をひと目で伝える絵を付ける。絵は飾りなので読み上げの対象にしない。
   言葉と絵の対応は RULES の上から順に調べ、h2 はどれにも当たらなければページの主題の絵を使う。 */
(() => {
  const script = document.currentScript;
  const theme = script?.dataset.theme || 'book';
  const sprite = new URL(script?.src || 'visual-guide.js', location.href).href.replace(/visual-guide\.js/, 'assets/icons/pictograms.svg');
  const RULES = [
    [/よくある|質問|Q&A|Q&A|疑問|困っていますか|気になりますか|心配ですか|どんなこと|分からない|わからない/, 'question'],
    [/悪質|トラブル|注意|危険|警告|気をつけ|禁止|対象外|できない/, 'warning'],
    [/個人情報|プライバシー/, 'lock'],
    [/緊急時|救急/, 'medical'],
    [/写真|撮り|撮影|撮る/, 'camera'],
    [/シミュレーター|試算|計算|点数/, 'calculator'],
    [/期限|締切|締め切|年末年始|スケジュール|日程|いつ終わる|いつまで|カレンダー|タイムライン|受付期間|開館時間|日ごと/, 'calendar'],
    [/推移|移り変わり|変わった|数字|統計/, 'trend'],
    [/使える？|セルフチェック|診断|対象となる|対象者|要件|条件|チェック|あなたの状況|現在の状況|当てはまる/, 'checklist'],
    [/書類|様式|申請書|持ち物|持っていく/, 'document'],
    [/り災|罹災|被災証明|証明書|証明・|判定|認定/, 'certificate'],
    [/ペット|犬|猫/, 'pet'],
    [/解体|撤去/, 'excavator'],
    [/仮設住宅|建設型|仮設団地|仮設への/, 'house-temporary'],
    [/みなし仮設|賃貸|家賃|市営住宅|県営住宅|公営住宅|空き家/, 'apartment'],
    [/井戸/, 'well'],
    [/農業|営農|農地|農林|農家|トラクター|畜舎/, 'tractor'],
    [/漁業|水産|ノリ|海苔/, 'fish'],
    [/ハウス等|作物|園芸/, 'crop'],
    [/応急修理|緊急修理|修理|補修|耐震|リフォーム|直す|修復/, 'house-repair'],
    [/ごみ|片付け|片づけ|仮置場|廃棄/, 'trash'],
    [/利子|融資|保証4号|資金繰り|金融/, 'bank'],
    [/ローン|貸付|借り/, 'loan'],
    [/減免|免除|減額|割引|補助率|税|保険料/, 'percent'],
    [/保険証|医療|病院|受診|救護/, 'medical'],
    [/保険|共済/, 'shield'],
    [/義援金|支援金|見舞金|弔慰金|補助金|給付|支給|お金|寄付|手当|費用|いくら|上限額|生活費|経済/, 'coins'],
    [/税金|家計/, 'yen'],
    [/水道|断水|給水|水の/, 'water'],
    [/電気|停電|ガス/, 'bulb'],
    [/ボランティア|災害VC/, 'shovel'],
    [/避難所|避難/, 'shelter'],
    [/食事|食料|物資|炊き出し|給食/, 'food'],
    [/風呂|入浴|銭湯/, 'bath'],
    [/車中|車で|車両|レンタカー|自動車/, 'car'],
    [/バス|交通/, 'bus'],
    [/こころ|心の|悩み|見守り/, 'heart'],
    [/健康|出産|女性|妊/, 'medical'],
    [/介護|高齢|シニア/, 'elder'],
    [/障がい|障害/, 'wheelchair'],
    [/子ども|子育て|保育|乳幼児/, 'baby'],
    [/学校|教育|就学|学び|学用品|奨学/, 'school'],
    [/家族|世帯|移住|新婚|結婚/, 'family'],
    [/救助法|支援法|激甚|非常災害|法律|弁護士|相続|条項|関連法|権利/, 'scale'],
    [/問い合わせ|お問合せ|窓口|電話|連絡先|相談先/, 'phone'],
    [/相談|声|話題/, 'speech'],
    [/会議|議事録|本部/, 'meeting'],
    [/進捗|割合|グラフ|件数/, 'chart'],
    [/比較|一覧表|並べて/, 'table'],
    [/マップ|地図|配置/, 'map'],
    [/5市町|市町村|自治体|お住まいの地域|地域|まち/, 'map'],
    [/市役所|役場|庁舎|支所|行政|会場|センター|拠点/, 'cityhall'],
    [/流れ|ステップ|進め方|手順|フロー|完了まで|段階|局面/, 'stairs'],
    [/約束|鉄則|大切|重要|ポイント|知っておく/, 'flag'],
    [/ロードマップ|再建に|復興|これから/, 'road'],
    [/最新|発表|お知らせ|発信|更新|トピックス|ニュース|変更点/, 'megaphone'],
    [/公式|一次情報|出典|資料|根拠|原文|PDF/, 'computer'],
    [/言葉|用語|ことば|意味|解説|読み方|見方/, 'book'],
    [/探す|検索|確認|選ぶ|選んで/, 'search'],
    [/事業|お店|店舗|企業|商工|産業|仕事|雇用|創業|求人/, 'shop'],
    [/機械|設備|工事/, 'tools'],
    [/住まい|住宅|住家|家が|自宅/, 'house'],
    [/雨|水害|浸水|冠水|河川|ハザード/, 'rain'],
    [/災害|防災/, 'shield'],
    [/活動|つなが|団体|協力|支援する/, 'handshake'],
    [/このガイド|このページ/, 'book'],
    [/支援|制度/, 'care'],
  ];
  const EMOJI = /^[\s　]*(?:[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}][\u{FE0F}\u{200D}\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*[\s　]*)+/u;
  const SKIP = '.vg-fig,.vg-hero,.home-hero-v2,[role="dialog"],.leaflet-container,.sr-only,.visually-hidden,summary,button,label';
  const iconFor = (text) => RULES.find(([pattern]) => pattern.test(text))?.[1];

  // すでに絵や番号が付いている見出しは、そのままにする。
  const hasMark = (heading) => {
    if (heading.querySelector('svg,img,input')) return true;
    const before = heading.previousElementSibling;
    if (before?.matches('svg,img,[aria-hidden="true"]')) return true;
    const box = heading.parentElement;
    if (box?.previousElementSibling?.matches('svg,img,[aria-hidden="true"]')) return true;
    const card = heading.closest('article,li,a');
    return Boolean(card?.querySelector(':scope > .visual-pictogram, :scope > svg, :scope > [aria-hidden="true"], :scope > header > svg'));
  };

  const decorate = (heading) => {
    if (heading.classList.contains('vg-head') && heading.querySelector(':scope > .vg-head__icon')) return;
    const text = heading.textContent.trim();
    if (!text || heading.closest(SKIP)) return;
    const major = heading.tagName === 'H2';
    if (hasMark(heading)) return;
    const icon = iconFor(text) || (major ? theme : '');
    if (!icon) return;
    const style = getComputedStyle(heading);
    if (/flex|grid/.test(style.display) && heading.children.length > 0 && !heading.classList.contains('vg-head')) return;

    const first = heading.firstChild;
    if (first?.nodeType === 3 && EMOJI.test(first.data)) first.data = first.data.replace(EMOJI, '');
    // 各ページの「見出しの中の span」向けの指定が当たらないよう、独自の要素名を使う。
    const body = document.createElement('vg-text');
    body.className = 'vg-head__text';
    body.append(...heading.childNodes);
    const mark = document.createElement('vg-icon');
    mark.className = 'vg-head__icon';
    mark.setAttribute('aria-hidden', 'true');
    mark.innerHTML = `<svg viewBox="0 0 64 64" focusable="false"><use href="${sprite}#${icon}"></use></svg>`;
    heading.append(mark, body);
    heading.classList.add('vg-head');
    if (style.textAlign === 'center') heading.classList.add('vg-head--center');
  };

  const main = document.querySelector('main');
  if (!main) return;
  const decorateAll = () => main.querySelectorAll('h2,h3').forEach(decorate);

  // 期間の図に「きょう」の線を引く。
  const today = Date.now() + 9 * 3600000;
  main.querySelectorAll('.vg-period').forEach((figure) => {
    const from = Date.parse(`${figure.dataset.from}T00:00:00Z`);
    const to = Date.parse(`${figure.dataset.to}T00:00:00Z`);
    const x = (today - from) / (to - from) * 100;
    if (!(x > 0 && x < 100)) return;
    figure.classList.add('vg-period--today');
    figure.insertAdjacentHTML('beforeend', `<span class="vg-period__today" style="--x:${x.toFixed(2)}%" aria-hidden="true"><b>きょう</b></span>`);
  });

  // 見出しは後から描かれることがあるので、変化があったときだけ付け直す。
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; decorateAll(); });
  };
  decorateAll();
  new MutationObserver((records) => {
    if (records.some((record) => [...record.addedNodes].some((node) => node.nodeType === 1 && !node.matches('.vg-head__icon,.vg-head__text') || node.nodeType === 3 && /^H[23]$/.test(record.target.tagName)))) schedule();
  }).observe(main, { childList: true, subtree: true });
})();
