// 数値の図の設定。
//  - anchor: 図を置く目印（ページ内で1か所だけの文字列）。place は "after"（既定）か "before"
//  - first : 目印が複数あるとき、最初の1つに置く
//  - facts : 図の数字の根拠になる、ページ本文の文字列。scripts/test-visual-guide.mjs が残っているか確かめる
//  - 日々変わる数値は sources/ や data/ の元データから作り、ここには書かない
const SAIKEN_FACTS = ["300万円", "250万円", "200万円", "150万円"];

const saiken = (anchor, extra = {}) => ({
  id: "saiken", type: "stack", anchor, icon: "coins",
  title: "生活再建支援金：家の被害と、これからの住まいで決まります",
  lead: "2人以上の世帯の場合（万円）", unit: "万円",
  series: ["基礎支援金（家の被害）", "加算支援金（住まいの再建）"],
  rows: [
    { icon: "house-damaged", label: "全壊など・建てる／買う", parts: [100, 200] },
    { icon: "house-damaged", label: "全壊など・直す", parts: [100, 100] },
    { icon: "house-damaged", label: "全壊など・借りる", parts: [100, 50] },
    { icon: "house-repair", label: "大規模半壊・建てる／買う", parts: [50, 200] },
    { icon: "house-repair", label: "大規模半壊・直す", parts: [50, 100] },
    { icon: "house-repair", label: "大規模半壊・借りる", parts: [50, 50] },
    { icon: "house", label: "中規模半壊・建てる／買う", parts: [0, 100] },
    { icon: "house", label: "中規模半壊・直す", parts: [0, 50] },
    { icon: "house", label: "中規模半壊・借りる", parts: [0, 25] },
  ],
  note: "「全壊など」には、やむを得ず解体した世帯と長期避難の世帯を含みます。「借りる」は民間の賃貸住宅です。1人暮らしの世帯は、それぞれ4分の3の金額です。",
  facts: SAIKEN_FACTS,
  ...extra,
});

const rent = (anchor, facts, extra = {}) => ({
  id: "rent", type: "bars", anchor, icon: "apartment",
  title: "みなし仮設：借りられる家賃の上限", lead: "住む人の数で変わります（1か月あたり）",
  rows: [
    { people: 1, label: "1人", value: 5.5, text: "5.5万円" },
    { people: 2, label: "2人", value: 6.5, text: "6.5万円" },
    { people: 4, label: "3〜4人", value: 9.5, text: "9.5万円" },
    { people: 5, label: "5人以上", value: 13, text: "13万円" },
  ],
  facts, ...extra,
});

const salesDrop = (anchor, extra = {}) => ({
  id: "sales-drop", type: "bars", anchor, icon: "trend",
  title: "めやすは「売上が20％以上減ったとき」", lead: "去年の同じ月を100としたとき",
  rows: [
    { icon: "calendar", label: "去年の同じ月", value: 100, text: "100", tone: "past" },
    { icon: "shop", label: "最近1か月", value: 80, text: "80以下" },
  ],
  note: "このほか、その後の2か月を含む3か月間の見込みも、20％以上減ることが条件です。創業して間もない方は比べ方が違います。くわしい条件は本文をご確認ください。",
  facts: ["20%以上減少"], ...extra,
});

const damageCaps = (anchor, facts) => ({
  id: "repair-caps", type: "bars", anchor, icon: "house-repair",
  title: "応急修理：市が業者へ支払う上限額", lead: "1世帯あたり・消費税込み", max: 75.7,
  rows: [
    { icon: "house-damaged", label: "半壊〜全壊", value: 75.7, text: `${facts[0]}円`.replace("円円", "円") },
    { icon: "house-repair", label: "準半壊", value: 36.7, text: `${facts[1]}円`.replace("円円", "円") },
  ],
  note: "現金を受け取る制度ではありません。上限を超えた工事の費用は、自己負担です。",
  facts,
});

const hqTrend = (hq, key, options) => {
  const wanted = ["2026-07-30", "2026-08-05", "2026-08-11", "2026-08-21", "2026-08-31", "2026-09-11", "2026-09-25", "2026-10-06"];
  const rows = wanted.map((date) => {
    const shot = hq.snapshots.filter((item) => item.date === date && Number.isFinite(item.totals?.[key])).at(-1);
    if (!shot) throw new Error(`県の会議資料に ${date} の ${key} がありません`);
    const [, month, dayOfMonth] = date.split("-").map(Number);
    return { date, label: `${month}/${dayOfMonth}`, value: shot.totals[key] };
  });
  return {
    type: "trend", rows,
    source: `出典：<a href="${hq.metadata.source}" target="_blank" rel="noopener">${hq.metadata.sourceName}の資料 ↗</a>。2026年10月6日までの記録で、いまの人数ではありません。`,
    ...options,
  };
};

export function buildFigures({ json, read }) {
  const demolition = json("sources/demolition-data.json");
  const housing = json("sources/temporary-housing-progress.json");
  const hq = (() => {
    const text = read("data/generated/hq-damage-data.js");
    return JSON.parse(text.slice(text.indexOf("{", text.indexOf("HQ_DAMAGE")), text.lastIndexOf("}") + 1));
  })();

  const period = { from: "2026-09-01", to: "2027-10-01", every: 2 };
  const cityPeriod = (id) => {
    const city = demolition.municipalities.find((item) => item.id === id);
    const { public: publicly, refund } = city.procedures;
    return {
      id: "period", type: "period", icon: "calendar", ...period,
      anchor: "<!-- MUNI_DEMOLITION_UPDATES_START -->", place: "before",
      title: `${city.name}：いつまで申請できる？`, lead: "帯が申請を受け付ける期間です",
      rows: [
        { icon: "excavator", label: "公費解体（市町村が解体）", start: publicly.start, end: publicly.deadline },
        { icon: "yen", label: "自費解体（払った費用の払い戻し）", end: refund.deadline, tone: 2, text: `${Number(refund.deadline.slice(0, 4))}年${Number(refund.deadline.slice(5, 7))}月${Number(refund.deadline.slice(8))}日まで` },
      ],
      note: "解体する前に、必ず窓口へ相談してください。予約の方法や必要書類は、このページの下でご案内しています。",
    };
  };

  const housingDone = {
    id: "housing-progress", type: "bars", icon: "house-temporary",
    title: "仮設住宅は、どこまでできた？", lead: `完成した戸数／整備する戸数（${Number(housing.asOf.slice(0, 4))}年${Number(housing.asOf.slice(5, 7))}月${Number(housing.asOf.slice(8))}日の県資料）`,
    max: 100, rest: ["完成", "これから"],
    rows: housing.municipalities.map((item) => ({ icon: "house-temporary", label: item.name, value: (item.completedUnits / item.units) * 100, text: `${item.completedUnits}／${item.units}戸` })),
    note: "熊本市の分は別の集計のため、含みません。完成した戸数は、募集中の戸数や入居している戸数とは違います。",
    source: `出典：<a href="${housing.source}" target="_blank" rel="noopener">熊本県の資料（PDF） ↗</a>`,
  };

  const evacuees = hqTrend(hq, "evacuees", {
    id: "evacuees", icon: "shelter", unit: "人", title: "避難所などにいた方は、どう変わった？", lead: "熊本県内の合計（2026年）",
  });

  return {
    "demolition.html": [{
      id: "period", type: "period", icon: "calendar", ...period, to: "2027-07-01",
      anchor: "<!-- DEMOLITION_TABLE_START -->", place: "before",
      title: "公費解体の申請を受け付ける期間", lead: "帯の終わりが申請の期限です",
      rows: demolition.municipalities.map((item) => {
        const { start, deadline, closed } = item.procedures.public;
        const jp = (iso) => `${Number(iso.slice(5, 7))}月${Number(iso.slice(8))}日`;
        const end = deadline ? `${deadline.startsWith("2027") ? "2027年" : ""}${jp(deadline)}` : "期限は確認できていません";
        return { label: item.name, start, end: deadline, tone: closed ? "past" : 1, text: `${start ? `${jp(start)}〜` : "〜"}${end}${closed ? `（${closed}）` : ""}` };
      }),
      note: "同じ市町村でも、自費解体の払い戻しは期限が違います。下の表でご確認ください。",
    }],
    "hikawa-demolition.html": [cityPeriod("hikawa")],
    "kumamoto-demolition.html": [cityPeriod("kumamoto")],
    "uki-demolition.html": [cityPeriod("uki")],
    "uto-demolition.html": [cityPeriod("uto")],
    "yatsushiro-demolition.html": [cityPeriod("yatsushiro")],
    "temporary-housing.html": [{ ...housingDone, anchor: "<!-- HOUSING_PROGRESS_START -->", place: "before" }],
    "guide.html": [{ ...housingDone, anchor: '<section class="guide-section first-actions">', place: "before" }],
    "timeline.html": [{ ...evacuees, anchor: '<section class="section dark timeline-page">', place: "before" }],
    "official.html": [{ ...evacuees, anchor: '<div class="hq-meeting-index" id="hqMeetingIndex"></div>', place: "before" }],
    "gienkin.html": [{
      id: "gienkin", type: "bars", icon: "coins", anchor: '<div class="demolition-table-wrap" style="overflow-x: auto; margin-top: 20px;">', place: "before", first: true,
      title: "家の被害ごとの義援金（県共通の金額）", lead: "1世帯あたり",
      rows: [
        { icon: "house-damaged", label: "全壊", value: 100, text: "100万円" },
        { icon: "house-damaged", label: "大規模半壊", value: 75, text: "75万円" },
        { icon: "house-damaged", label: "中規模半壊", value: 50, text: "50万円" },
        { icon: "house-repair", label: "半壊", value: 30, text: "30万円" },
        { icon: "house-repair", label: "準半壊", value: 10, text: "10万円" },
        { icon: "house", label: "一部損壊", value: 5, text: "5万円" },
      ],
      note: "お住まいの市町村によって、これに上乗せがあります。上乗せを含む金額は、下の表でご確認ください。",
      facts: ["1,000,000円", "750,000円", "500,000円", "300,000円", "100,000円", "50,000円"],
    }],
    "risai-certificate.html": [saiken('<h3 class="money-subhead">2人以上の世帯はいくら？</h3>')],
    "reconstruction-money.html": [saiken('<section class="money-section money-shell" aria-labelledby="municipal-loan-title">', {
      place: "before", factsIn: "risai-certificate.html",
      source: '<a href="risai-certificate.html#support">支援金のくわしい説明を見る →</a>',
    })],
    "uki-support.html": [
      saiken('<div class="uki-money-table"><table><thead><tr><th>被害程度</th>', { place: "before", facts: ["+200万円", "+100万円", "+50万円", "25万円"] }),
      rent("<h3>賃貸型応急住宅（みなし仮設）</h3></header>", ["1人5.5万円／2人6.5万円／3〜4人9.5万円／5人以上13万円"]),
    ],
    "yatsushiro-support.html": [
      saiken('<div class="ys-money-table"><b>複数人世帯の合計上限</b>', { place: "before" }),
      rent('<div class="ys-rents">', ["単身 5.5万円", "2人 6.5万円", "3〜4人 9.5万円", "5人以上 13万円"], { place: "before" }),
    ],
    "yatsushiro-rebuild.html": [saiken('<div class="matrix-section">', { place: "before", facts: ["300 万円", "250 万円", "200 万円", "150 万円"] })],
    "uto-housing.html": [
      { ...damageCaps('<div class="eligibility-panel"><h3>対象となる可能性がある世帯</h3>', ["75万7,000円", "36万7,000円"]), place: "before" },
      rent('<div class="rent-table"><h3>世帯人数ごとの家賃上限</h3>', ["5.5万円", "6.5万円", "9.5万円", "13万円"], { place: "before", note: "上限を超える家賃の住宅は、差額を自分で払っても利用できません。" }),
    ],
    "uto-repair.html": [{ ...damageCaps('<div class="limit-grid">', ["757,000", "367,000"]), place: "before" }],
    "yatsushiro-loan.html": [
      {
        id: "income-limit", type: "bars", icon: "family", anchor: "<h3>1. 世帯人員ごとの前年総所得基準額</h3>",
        title: "申し込める世帯の所得のめやす", lead: "前の年の総所得が、この金額以下の世帯",
        rows: [
          { people: 1, label: "1人", value: 220, text: "220万円" },
          { people: 2, label: "2人", value: 430, text: "430万円" },
          { people: 3, label: "3人", value: 620, text: "620万円" },
          { people: 4, label: "4人", value: 730, text: "730万円" },
          { icon: "house-damaged", label: "住まいが滅失した世帯", value: 1270, text: "1,270万円", tone: 2 },
        ],
        note: "5人以上は、730万円に1人増えるごとに30万円を足した金額です。",
        facts: ["220 万円以下", "430 万円以下", "620 万円以下", "730 万円以下", "1,270 万円以下"],
      },
      {
        id: "loan-limit", type: "bars", icon: "loan", anchor: '<h3 style="margin-top:36px;">2. 被害程度・負傷別の貸付限度額一覧</h3>',
        title: "借りられる金額の上限", lead: "世帯主に大きなけががない場合",
        rows: [
          { icon: "bag", label: "家財の3分の1以上の損害", value: 150, text: "150万円" },
          { icon: "house-repair", label: "住まいの半壊〜大規模半壊", value: 170, text: "170万円" },
          { icon: "house-damaged", label: "住まいの全壊", value: 250, text: "250万円" },
        ],
        note: "世帯主に1か月以上の療養が必要なけががあるときや、特別な事情があるときは、上限が上がります（最大350万円）。",
        facts: ["150 万円", "170 万円", "250 万円", "350 万"],
      },
    ],
    "hikawa-genmen.html": [
      {
        id: "house-tax", type: "bars", icon: "house", anchor: '<h3>（2）家屋 <span class="genmen-badge-auto">申請は不要</span></h3>',
        title: "家の固定資産税は、どれだけ軽くなる？", lead: "色のついた部分が、減る割合", max: 10, rest: ["減る分", "納める分"],
        rows: [
          { icon: "house-damaged", label: "全壊", value: 10, text: "全額" },
          { icon: "house-damaged", label: "大規模半壊", value: 6, text: "10分の6" },
          { icon: "house-repair", label: "中規模半壊・半壊", value: 4, text: "10分の4" },
          { icon: "excavator", label: "半壊以上で解体", value: 10, text: "全額" },
        ],
        facts: ["10分の6", "10分の4", "半壊以上で解体したとき"],
      },
      {
        id: "care-fee", type: "bars", icon: "elder", anchor: '<strong>半壊以上で解体した場合は申請が必要です</strong>）。</p>',
        title: "介護保険料は、どれだけ軽くなる？", lead: "色のついた部分が、減る割合", max: 2, rest: ["減る分", "納める分"],
        rows: [
          { icon: "house-damaged", label: "全壊", value: 2, text: "全額" },
          { icon: "house-repair", label: "半壊〜大規模半壊", value: 1, text: "2分の1" },
          { icon: "excavator", label: "半壊以上で解体（要申請）", value: 2, text: "全額" },
        ],
        facts: ["大規模半壊・中規模半壊・半壊</td><td>2分の1", "全額免除（要申請）"],
      },
    ],
    "uto-jizokuka.html": [
      {
        id: "subsidy-limit", type: "bars", icon: "coins", anchor: '<div class="matrix-container">', place: "before",
        title: "受け取れる補助金の上限", lead: "被害の受け方で変わります",
        rows: [
          { icon: "tools", label: "直接被害（店や機械が壊れた）", value: 200, text: "200万円" },
          { icon: "trend", label: "間接被害（売上が減った）", value: 100, text: "100万円", tone: 2 },
        ],
        note: "かかった費用のうち、補助されるのは原則3分の2までです。",
        facts: ["直接被害", "間接被害", "2/3 以内"],
      },
    ],
    "reconstruction-work-business.html": [{
      id: "saishuppatsu-rate", type: "bars", icon: "shop", anchor: '<div class="work-loan-facts"><div><span>中小企業・小規模・個人</span>', place: "before",
      title: "直す費用のうち、補助される割合", max: 100, rest: ["補助される分", "自分で払う分"],
      rows: [
        { icon: "shop", label: "中小企業・小規模・個人", value: 75, text: "4分の3" },
        { icon: "factory", label: "中堅企業", value: 50, text: "2分の1" },
        { icon: "tools", label: "多重被災事業者（5億円まで）", value: 100, text: "全額" },
      ],
      facts: ["補助率 3/4", "補助率 1/2", "定額 10/10"],
    }],
    "uki-living-support.html": [{
      id: "childcare-fee", type: "bars", icon: "baby", anchor: '<div class="uto-card-amount">全壊・大規模半壊は全額、中規模半壊・半壊は50％、準半壊は30％を減免。</div>',
      title: "保育料が減る割合", max: 100, rest: ["減る分", "納める分"],
      rows: [
        { label: "全壊・大規模半壊", value: 100, text: "全額" },
        { label: "中規模半壊・半壊", value: 50, text: "50％" },
        { label: "準半壊", value: 30, text: "30％" },
      ],
      facts: ["中規模半壊・半壊は50％、準半壊は30％を減免"],
    }],
    "yatsushiro-safetynet4.html": [salesDrop('<div class="sim-container">', { place: "before", facts: ["20%"] })],
    "kashima-safetynet4.html": [salesDrop('<h2 id="criteria-title">認定要件・申請様式の3区分</h2>')],
    "uto-interest-subsidy.html": [{
      id: "who-pays", type: "flow", icon: "bank", anchor: '<section class="waste-section" id="gekijin-section" aria-labelledby="gekijin-title">', place: "before",
      title: "利子は、あとから市が全額を補います", lead: "最長3年・1年あたり100万円まで",
      steps: [["shop", "お店・会社", "お金を借りる"], ["bank", "金融機関", "利子を支払う"], ["cityhall", "宇土市", "支払った利子を補う"]],
      facts: ["年最大100万円", "最長3年"],
    }],
    "hikawa-interest-subsidy.html": [{
      id: "who-pays", type: "flow", icon: "bank", anchor: '<section class="waste-section" id="loans-section" aria-labelledby="loans-title">', place: "before",
      title: "利子は、あとから町が全額を補います", lead: "初めて返済した日から最長5年間",
      steps: [["shop", "お店・会社", "お金を借りる"], ["bank", "金融機関", "利子を支払う"], ["cityhall", "氷川町", "支払った利子を補う"]],
      facts: ["初回償還から最長5年間", "全額（10/10）"],
    }],
    "uto-fukko-hq.html": [
      {
        id: "damage", type: "pairs", icon: "house-damaged", anchor: '<div style="overflow-x:auto;">', place: "before",
        title: "家の被害の判定は、どう変わった？", lead: "2次調査（再調査）が進み、判定が見直されています", unit: "件", max: 1115,
        series: ["第1回（10月26日時点）", "第2回（11月16〜19日時点）"],
        rows: [
          { label: "全壊", pair: [75, 99] }, { label: "大規模半壊", pair: [120, 174] }, { label: "中規模半壊", pair: [284, 431] },
          { label: "半壊", pair: [677, 898] }, { label: "準半壊", pair: [1115, 1065] },
        ],
        note: "このほか一部損壊が、第1回は5,093件、第2回は5,094件です。",
        facts: ["全壊75 / 大半120 / 中半284 / 半677 / 準半1,115 / 一部5,093", "全壊99 / 大半174 / 中半431 / 半898 / 準半1,065 / 一部5,094"],
      },
      {
        id: "applications", type: "pairs", icon: "checklist", anchor: '<section class="waste-section" id="pillars" aria-labelledby="pillars-title">', place: "before",
        title: "支援の申請は、どれだけ増えた？", unit: "件", max: 486,
        series: ["第1回（10月26日時点）", "第2回（11月16〜19日時点）"],
        rows: [
          { icon: "house-repair", label: "応急修理", pair: [245, 486] }, { icon: "excavator", label: "公費解体", pair: [252, 352] },
          { icon: "apartment", label: "みなし仮設", pair: [37, 57] }, { icon: "coins", label: "生活再建支援金", pair: [58, 100] },
        ],
        facts: ["応急修理245・公費解体252件/297棟・みなし37・支援金58", "応急修理486・公費解体352件/428棟・みなし57・支援金100"],
      },
    ],
    "uto-roadmap.html": [{
      id: "deadlines", type: "period", icon: "calendar", from: "2026-10-01", to: "2029-10-01", every: 6,
      anchor: '<div class="rm-gantt-wrap">', place: "before",
      title: "どの支援が、いつまで続く？", lead: "帯の終わりが期限です",
      rows: [
        { icon: "excavator", label: "自費解体の払い戻し", end: "2026-12-28", text: "2026年12月28日まで" },
        { icon: "loan", label: "災害援護資金（貸付）", end: "2027-01-29", text: "2027年1月29日まで" },
        { icon: "excavator", label: "公費解体の申請", end: "2027-03-31", text: "2027年3月31日まで" },
        { icon: "coins", label: "生活再建支援金（基礎）", end: "2027-08-27", text: "2027年8月27日まで" },
        { icon: "house-repair", label: "応急修理の完了", end: "2028-01-27", text: "2028年1月27日まで" },
        { icon: "coins", label: "生活再建支援金（加算）", end: "2029-08-27", text: "2029年8月27日まで" },
      ],
      facts: ["申請 R8.12.28", "申請期限 R9.1.29", "申請期限 R9.3.31", "期限 R9.8.27", "完了期限 R10.1.27", "期限 R11.8.27"],
    }],
  };
}
