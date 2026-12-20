window.REPORT_DATA = {
  disaster: { occurred: "2026-07-28T16:27:00+09:00", name: "令和8年熊本地震" },
  officialSources: [
    { level: "国・8月7日更新", name: "内閣府 令和8年熊本地震", description: "被害・政府対応、災害救助法、激甚災害、特定非常災害、会議資料の公式集約", url: "https://www.bousai.go.jp/updates/r8kumamoto_jishin/index.html" },
    { level: "県・8月7日更新", name: "熊本県 令和8年熊本地震", description: "被害情報、災害対策本部資料、注意喚起、生活・支援情報の公式集約", url: "https://www.pref.kumamoto.jp/soshiki/1/274517.html" },
    { level: "県・リアルタイム", name: "防災情報くまもと", description: "避難情報、避難所、気象・河川・地震などの発令・観測情報", url: "https://portal.bousai.pref.kumamoto.jp/" }
  ],
  municipalities: [
    { name: "熊本市", url: "https://www.city.kumamoto.jp/" }, { name: "八代市", url: "https://www.city.yatsushiro.lg.jp/" },
    { name: "水俣市", url: "https://www.city.minamata.lg.jp/" }, { name: "山鹿市", url: "https://www.city.yamaga.kumamoto.jp/" },
    { name: "菊池市", url: "https://www.city.kikuchi.lg.jp/" }, { name: "宇土市", url: "https://www.city.uto.lg.jp/" },
    { name: "上天草市", url: "https://www.city.kamiamakusa.kumamoto.jp/" }, { name: "宇城市", url: "https://www.city.uki.kumamoto.jp/" },
    { name: "天草市", url: "https://www.city.amakusa.kumamoto.jp/" }, { name: "合志市", url: "https://www.city.koshi.lg.jp/" },
    { name: "美里町", url: "https://www.town.kumamoto-misato.lg.jp/" }, { name: "大津町", url: "https://www.town.ozu.kumamoto.jp/" },
    { name: "菊陽町", url: "https://www.town.kikuyo.lg.jp/" }, { name: "西原村", url: "https://www.vill.nishihara.kumamoto.jp/" },
    { name: "御船町", url: "https://www.town.mifune.kumamoto.jp/" }, { name: "嘉島町", url: "https://www.town.kumamoto-kashima.lg.jp/" },
    { name: "益城町", url: "https://www.town.mashiki.lg.jp/" }, { name: "甲佐町", url: "https://www.town.kosa.lg.jp/" },
    { name: "氷川町", url: "https://www.town.hikawa.kumamoto.jp/" }, { name: "芦北町", url: "https://www.town.ashikita.lg.jp/" },
    { name: "津奈木町", url: "https://www.town.tsunagi.lg.jp/" }
  ],
  municipalEvents: [
    {
      date: "2026-07-29", meeting: 492, page: 2, category: "制度",
      areas: ["熊本市", "八代市", "水俣市", "山鹿市", "菊池市", "宇土市", "上天草市", "宇城市", "天草市", "合志市", "美里町", "大津町", "菊陽町", "西原村", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町", "津奈木町"],
      title: "災害救助法を適用", detail: "震度5強以上の市町村として、災害救助法の適用対象に含まれています。",
      pdf: "sources/hinokuni-meetings/20260729火の国会議.pdf"
    },
    {
      date: "2026-08-02", meeting: 496, page: 3, category: "生活支援",
      areas: ["宇土市", "宇城市", "八代市", "氷川町"],
      title: "宿泊支援提供事業の実施を決定", detail: "県旅館ホテル生活衛生同業組合と連携した宿泊支援の対象。8月2日は宇土市でホテルへの移動1件が報告されました。",
      pdf: "sources/hinokuni-meetings/20260802火の国会議496回.pdf"
    },
    {
      date: "2026-08-02", meeting: 496, page: 3, category: "生活支援",
      areas: ["天草市", "上天草市", "宇土市", "宇城市", "八代市", "氷川町", "水俣市", "御船町"],
      title: "入浴支援事業を実施", detail: "県の入浴支援事業が実施中と報告されました。",
      pdf: "sources/hinokuni-meetings/20260802火の国会議496回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 2, category: "ライフライン",
      areas: ["宇城市", "甲佐町", "八代市", "氷川町"],
      title: "断水が継続", detail: "4市町の合計で44,380戸。宇城市は試験通水実施中です。市町別の戸数は資料に記載されていません。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 2, category: "生活支援",
      areas: ["熊本市", "宇土市", "宇城市", "八代市", "氷川町", "甲佐町", "美里町", "御船町", "嘉島町"],
      title: "ホテル避難の対象地域", detail: "宿泊支援提供事業の実施対象。受け入れ施設114施設、申込289件、マッチング済み6件は全体値で、市町別内訳ではありません。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 3, category: "生活支援",
      areas: ["熊本市", "天草市", "上天草市", "宇土市", "宇城市", "八代市", "氷川町", "水俣市", "御船町", "美里町"],
      title: "入浴支援事業を実施", detail: "県の入浴支援事業が実施中と報告されました。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 3, category: "住まい",
      areas: ["宇城市", "氷川町"],
      title: "建設型応急住宅の整備を決定", detail: "最初の建設型応急住宅を整備する自治体として報告されました。戸数・場所はこの資料に記載されていません。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 3, category: "住まい",
      areas: ["御船町", "甲佐町", "美里町"],
      title: "住宅支援制度の受付を開始", detail: "賃貸型応急住宅と住宅の応急修理制度の受付開始自治体として報告されました。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["熊本市"], title: "災害VCが活動開始", detail: "8月3日開所、8月4日活動開始。一般ボランティア募集は8月5日開始予定。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["嘉島町"], title: "災害VCが活動中", detail: "8月2日から活動開始と報告されました。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["益城町"], title: "災害VCが活動中", detail: "8月1日に開所・活動開始。全国から1日30人を募集。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["八代市"], title: "災害VCは開所、活動開始日は未定", detail: "7月29日開所。鏡町武道場とグラウンドに設置。設置場所も断水継続中。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["宇土市"], title: "災害VCが活動中", detail: "8月2日開所、8月3日活動開始。設置場所は時間通水。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["宇城市"], title: "災害VCは開所、活動開始日は未定", detail: "物資仕分けや段ボールベッド組み立て等を約50人で実施。ニーズ約160件は家屋内片付け等。いずれも会議報告時点の概数です。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["美里町"], title: "災害VCが活動開始", detail: "7月29日開所、8月4日活動開始。全国から募集し、当日は約30人が参加。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["御船町"], title: "災害VCが活動中", detail: "8月1日開所、8月3日活動開始。仮置き場は8月28日まで設置予定。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["甲佐町"], title: "災害VCが活動開始", detail: "7月29日開所、8月4日活動開始。九州内からボランティアを募集。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["氷川町"], title: "災害VCは活動準備中", detail: "8月3日からニーズ調査、8月8日活動開始予定。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["芦北町"], title: "災害VCを開所", detail: "8月4日開所、8月7日活動開始予定（準備ができ次第開始）。旧田ノ浦支所に設置。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-04", meeting: 498, page: 4, category: "ボランティア",
      areas: ["上天草市"], title: "通常VCとして活動見込み", detail: "通常のボランティアセンターとして活動見込みと報告されました。",
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 2, category: "ライフライン",
      areas: ["宇城市", "甲佐町", "八代市", "氷川町"],
      title: "断水が継続", detail: "4市町の合計で43,710戸。試験通水実施中です。市町別戸数は火の国会議資料に記載されていません。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 2, category: "生活支援",
      areas: ["熊本市", "宇土市", "宇城市", "八代市", "氷川町", "甲佐町", "美里町", "御船町", "嘉島町", "益城町"],
      title: "ホテル避難の対象地域を拡大", detail: "受け入れ127施設、申込561件。連絡済192件のうち、マッチング済み16件、調整中54件、辞退57件、不通65件は事業全体値です。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 3, category: "生活支援",
      areas: ["熊本市", "天草市", "上天草市", "宇土市", "宇城市", "八代市", "氷川町", "水俣市", "御船町", "美里町", "嘉島町", "益城町"],
      title: "入浴支援事業を実施", detail: "県の入浴支援事業が実施中と報告されました。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 3, category: "住まい",
      areas: ["八代市", "水俣市", "菊池市", "美里町", "西原村", "御船町", "益城町", "嘉島町", "甲佐町"],
      title: "賃貸型応急住宅の受付を開始", detail: "会議資料に受付開始自治体として列挙。資料中で益城町は重複記載されています。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 3, category: "住まい",
      areas: ["水俣市", "菊池市", "宇土市", "上天草市", "天草市", "合志市", "美里町", "大津町", "菊陽町", "西原村", "御船町", "甲佐町", "芦北町"],
      title: "住宅の応急修理受付を開始", detail: "準備が整った自治体から受付を開始。緊急修理制度は8月27日まで延長と報告されました。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 4, category: "ボランティア",
      areas: ["宇城市"], title: "個人宅ニーズ受付を開始", detail: "8月5日に受付開始。民生委員と連携し約160件を把握、当日は約50人が活動したと県社協から報告されました。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 4, category: "ボランティア",
      areas: ["八代市"], title: "災害VC活動開始を8月10日の目標に", detail: "ニーズ受付チラシを公開・配布。鏡地区、千丁地区で大きな被害があり、サテライト設置も検討しています。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-05", meeting: 499, page: 5, category: "ボランティア",
      areas: ["氷川町"], title: "災害VCは8月8日活動開始予定", detail: "コンテナやスポットクーラー等を整備し、1日50人を募集して開始する予定です。",
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf"
    },
    {
      date: "2026-08-06", meeting: 500, page: 2, category: "ライフライン",
      areas: ["宇城市", "甲佐町", "八代市", "氷川町"], title: "断水が継続", detail: "4市町の合計で36,880戸。試験通水実施中です。市町別戸数は火の国会議資料に記載されていません。",
      pdf: "sources/hinokuni-meetings/20260806火の国会議500回.pdf"
    },
    {
      date: "2026-08-06", meeting: 500, page: 2, category: "生活支援",
      areas: ["熊本市", "宇土市", "宇城市", "八代市", "氷川町", "甲佐町", "美里町", "御船町", "嘉島町", "益城町"],
      title: "ホテル避難の受付が進む", detail: "受け入れ134施設、申込760件。連絡済486件の内訳はマッチング済み61件、調整中225件、辞退94件、不通106件で、いずれも事業全体値です。",
      pdf: "sources/hinokuni-meetings/20260806火の国会議500回.pdf"
    },
    {
      date: "2026-08-06", meeting: 500, page: 3, category: "住まい",
      areas: ["宇城市", "氷川町", "熊本市"], title: "建設型応急住宅を整備", detail: "宇城市3団地50戸、氷川町1団地20戸を整備中。熊本市は城南地区40戸、富合地区10戸を建設予定と報告されました。",
      pdf: "sources/hinokuni-meetings/20260806火の国会議500回.pdf"
    },
    {
      date: "2026-08-06", meeting: 500, page: 5, category: "ボランティア",
      areas: ["八代市"], title: "災害VCは8月10日から活動", detail: "8月10日から16日まで1日30人を募集。鏡地区を拠点とし、離れた地区への対応が課題と報告されました。",
      pdf: "sources/hinokuni-meetings/20260806火の国会議500回.pdf"
    },
    {
      date: "2026-08-06", meeting: 500, page: 9, category: "住まい",
      areas: ["宇城市"], title: "応急危険度判定は約6割", detail: "宇城市では約8,000件が対象で約6割の判定を終了し、8月12日の完了を目標としていると建築士会から報告されました。",
      pdf: "sources/hinokuni-meetings/20260806火の国会議500回.pdf"
    },
    {
      date: "2026-08-07", meeting: 501, page: 2, category: "ライフライン",
      areas: ["宇城市", "八代市", "氷川町"], title: "断水36,730戸、応急復旧は8月末目途", detail: "3市町の合計値で、市町別戸数は原資料に記載されていません。試験通水を実施中です。",
      pdf: "sources/hinokuni-meetings/20260807火の国会議501回.pdf"
    },
    {
      date: "2026-08-07", meeting: 501, page: 2, category: "生活支援",
      areas: ["熊本市", "宇土市", "宇城市", "八代市", "氷川町", "甲佐町", "美里町", "御船町", "嘉島町", "益城町"], title: "ホテル避難の申込み868件", detail: "受入れ140施設。連絡済677件の内訳はマッチング済み88件、調整中349件、辞退102件、不通138件で、いずれも事業全体値です。",
      pdf: "sources/hinokuni-meetings/20260807火の国会議501回.pdf"
    },
    {
      date: "2026-08-07", meeting: 501, page: 3, category: "住まい",
      areas: ["宇城市", "氷川町", "熊本市"], title: "建設型応急住宅120戸を整備・予定", detail: "宇城市50戸、氷川町20戸を整備中。熊本市は城南地区40戸、富合地区10戸を建設予定です。",
      pdf: "sources/hinokuni-meetings/20260807火の国会議501回.pdf"
    },
    {
      date: "2026-08-07", meeting: 501, page: 4, category: "ボランティア",
      areas: ["芦北町", "氷川町", "八代市"], title: "災害VC11か所の活動開始見通し", detail: "芦北町は8月7日、氷川町は8月8日、八代市は8月10日に活動開始し、全センターで活動開始済みまたは開始日決定と報告されました。",
      pdf: "sources/hinokuni-meetings/20260807火の国会議501回.pdf"
    },
    {
      date: "2026-08-07", meeting: 501, page: 8, category: "要配慮者",
      areas: ["宇城市", "氷川町", "八代市"], title: "障害者・外国人への訪問支援を展開", detail: "障害のある在宅避難者への物資配布とニーズ調査を実施。氷川町と八代市には外国人向け物資拠点を設けると報告されました。",
      pdf: "sources/hinokuni-meetings/20260807火の国会議501回.pdf"
    },
    {
      date: "2026-08-08", meeting: 502, page: 2, category: "ライフライン",
      areas: ["宇城市", "八代市", "氷川町"], title: "断水34,780戸、試験通水を継続", detail: "3市町の合計値です。市町別戸数は原資料に記載されていません。8月末を目途に応急復旧の見込みと報告されました。",
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf"
    },
    {
      date: "2026-08-08", meeting: 502, page: 2, category: "生活支援",
      areas: ["熊本市", "宇土市", "宇城市", "八代市", "氷川町", "甲佐町", "美里町", "御船町", "嘉島町", "益城町"], title: "ホテル避難の申込み935件", detail: "受入れ148施設。連絡済862件の内訳はマッチング済み98件、調整中450件、辞退106件、不通208件で、いずれも事業全体値です。",
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf"
    },
    {
      date: "2026-08-08", meeting: 502, page: 3, category: "住まい",
      areas: ["宇城市", "氷川町", "美里町", "熊本市"], title: "建設型応急住宅132戸を整備・予定", detail: "宇城市50戸、氷川町20戸を整備中、美里町12戸は8月9日着手。熊本市は城南地区40戸、富合地区10戸を建設予定です。",
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf"
    },
    {
      date: "2026-08-08", meeting: 502, page: 5, category: "ボランティア",
      areas: ["氷川町"], title: "災害VCが活動開始、52人参加", detail: "8月8日に活動を開始し、52人のボランティアが参加。県内では10市町の災害VCが稼働中と報告されました。",
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf"
    },
    {
      date: "2026-08-08", meeting: 502, page: 6, category: "避難",
      areas: ["宇土市"], title: "避難所集約を検討", detail: "宇土市災害対策本部の張り紙として、8月11日15時に全避難所を閉鎖し、新たな避難所を開設予定との情報が共有されました。最新の公式情報を確認してください。",
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf"
    },
    {
      date: "2026-08-08", meeting: 502, page: 8, category: "要配慮者",
      areas: ["宇城市", "美里町", "八代市", "氷川町"], title: "母子・在宅・避難所支援を継続", detail: "宇城市の母子健康避難所、感染対策、美里町の在宅・車中泊への支援、八代市の段ボールベッド活用、氷川町の福祉サービス再接続が報告されました。",
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf"
    },
    {
      date: "2026-08-08", meeting: 502, page: 9, category: "住まい",
      areas: ["八代市", "宇城市", "氷川町", "宇土市"], title: "家屋保全と応急危険度判定を支援", detail: "ブルーシート展張は八代市24棟、宇城市18棟。八代市鏡の応急危険度判定は当日終了し、氷川町では緊急修理制度の簡易化した仕組みを実施。宇土市ではブロック塀廃材の搬出先が課題と報告されました。",
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf"
    },
    {
      date: "2026-08-21", meeting: 514, page: 2, category: "住まい",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町"],
      title: "建設型応急住宅は15団地318戸へ", detail: "熊本市50戸、八代市104戸、宇土市17戸、宇城市50戸、美里町52戸、甲佐町20戸、氷川町75戸の整備状況が報告されました。",
      pdf: "sources/hinokuni-meetings/20260821火の国会議514回.pdf"
    },
    {
      date: "2026-08-21", meeting: 514, page: 2, category: "生活支援",
      areas: ["熊本市", "宇土市", "宇城市", "八代市", "氷川町", "甲佐町", "美里町", "御船町", "嘉島町", "益城町"],
      title: "ホテル避難は401件・906人", detail: "受入可能181施設、申込1,307件、マッチング401件・906人と報告されました。",
      pdf: "sources/hinokuni-meetings/20260821火の国会議514回.pdf"
    },
    { date:"2026-09-08", meeting:525, page:4, category:"住まい", areas:["熊本市","八代市","宇土市","宇城市","美里町","甲佐町","氷川町"], title:"建設型応急住宅は22団地584戸へ", detail:"八代市169戸、宇城市149戸など7市町で整備。氷川町吉本仮設20戸は9月5日に入居開始。", pdf:"sources/hinokuni-meetings/20260908火の国会議525回.pdf" },
    { date:"2026-09-11", meeting:526, page:4, category:"住まい", areas:["熊本市","八代市","宇土市","宇城市","美里町","甲佐町","氷川町"], title:"建設型応急住宅は22団地594戸、入居開始へ", detail:"9月8日時点（熊本市除く）で建設型20戸43人、賃貸型111戸269人が入居。", pdf:"sources/hinokuni-meetings/20260911火の国会議526回.pdf" },
    { date:"2026-09-15", meeting:527, page:4, category:"住まい", areas:["熊本市","八代市","宇土市","宇城市","美里町","甲佐町","氷川町"], title:"建設型応急住宅は22団地614戸へ", detail:"美里町72戸、甲佐町30戸へ増工。氷川町吉本20戸（9/5）、鹿島18戸（9/10）が入居開始。八代・氷川で2階建て仮設も着工。", pdf:"sources/hinokuni-meetings/20260915火の国会議527回.pdf" },
    { date:"2026-09-18", meeting:528, page:4, category:"住まい", areas:["熊本市","八代市","宇土市","宇城市","美里町","甲佐町","氷川町"], title:"建設型応急住宅は25団地700戸へ", detail:"熊本市50戸（9/19入居）、八代市242戸など7市町700戸へ拡大。氷川町では自宅敷地内への建設型仮設工事に着手。", pdf:"sources/hinokuni-meetings/20260918火の国会議528回.pdf" },
    { date:"2026-09-22", meeting:529, page:4, category:"住まい", areas:["宇城市"], title:"宇城市当尾仮設団地が入居開始へ", detail:"宇城市の建設型仮設（第一期50戸）のうち当尾仮設が9月23日から入居開始。7市町で700戸の整備が進む。", pdf:"sources/hinokuni-meetings/20260922火の国会議529回.pdf" },
    { date:"2026-09-25", meeting:530, page:1, category:"生活支援", areas:["宇城市"], title:"宇城市での炊き出し支援を10月第2週まで延長", detail:"食支援が必要な世帯への調査完了まで、キッチンカー等の炊き出し支援を10月第2週まで延長することが決定。", pdf:"sources/hinokuni-meetings/20260925火の国会議530回.pdf" },
    { date:"2026-09-29", meeting:531, page:3, category:"住まい", areas:["八代市","上天草市","宇城市"], title:"建設型応急住宅は26団地772戸へ・八代等で公費解体開始", detail:"建設型仮設は八代市302戸など7市町772戸へ拡大。八代市・上天草市で9/28から公費解体の受付開始。", pdf:"sources/hinokuni-meetings/20260929火の国会議531回.pdf" },
    { date:"2026-10-02", meeting:532, page:6, category:"生活支援", areas:["熊本市"], title:"熊本市災害VCが10月18日で閉所・通常VCへ移行予定", detail:"熊本市災害VCが10月18日で閉所し通常VCへ移行予定と発表。八代・宇城・宇土・氷川の4市町が毎日型を継続。", pdf:"sources/hinokuni-meetings/20261002火の国会議532回.pdf" }
  ],
  supportCategories: [
    { key: "materials", label: "物資・食料", description: "飲料水、衛生用品、寝具、炊き出しなど" },
    { key: "water", label: "水・衛生・入浴", description: "生活用水、トイレ、衛生環境、入浴支援" },
    { key: "shelter", label: "避難生活", description: "避難所環境、段ボールベッド、車中泊" },
    { key: "housing", label: "住まい", description: "ホテル避難、応急住宅、住宅修理" },
    { key: "welfare", label: "福祉・医療", description: "要配慮者、福祉避難所、医療との連携" },
    { key: "children", label: "子ども・子育て", description: "子どもの居場所、妊産婦・乳幼児支援" },
    { key: "volunteer", label: "ボランティア・助成", description: "活動人員、災害VC、支援団体向け助成" },
    { key: "access", label: "情報・アクセシビリティ", description: "聴覚障害、外国人、情報入手支援" }
  ],
  supportEvents: [
    { date:"2026-08-01", meeting:495, page:6, category:"materials", title:"物資ニーズのマッチングを調整", detail:"水、体拭きシート、災害VC用飲料水などの物資ニーズをSEMA関連で調整中と報告。", areas:[], pdf:"sources/hinokuni-meetings/20260801火の国会議495回.pdf" },
    { date:"2026-08-01", meeting:495, page:6, category:"shelter", title:"避難所設備等のニーズを調査", detail:"トイレカー、ラップポン、段ボールベッド、紙管パーテーション、キッチンカーによる炊き出しなどをEDAN関連で調査。", areas:[], pdf:"sources/hinokuni-meetings/20260801火の国会議495回.pdf" },
    { date:"2026-08-01", meeting:495, page:7, category:"water", title:"生活用水不足が継続", detail:"八代市・氷川町では飲料水は充足してきたとの報告がある一方、生活用水不足が課題。宇土市災害VCではトイレカー支援が必要と報告。", areas:["八代市","氷川町","宇土市"], pdf:"sources/hinokuni-meetings/20260801火の国会議495回.pdf" },
    { date:"2026-08-01", meeting:495, page:8, category:"children", title:"避難所で子どもの居場所を実施", detail:"八代市第二中学校で子どもひろばを実施し、小中高校生約20人が参加。人数は会議報告時点の概数。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260801火の国会議495回.pdf" },
    { date:"2026-08-02", meeting:496, page:5, category:"volunteer", title:"避難所の物資作業に人手不足", detail:"八代市体育館で物資受付・仕分けの人手が不足し、保健師が物資作業に追われていると報告。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260802火の国会議496回.pdf" },
    { date:"2026-08-02", meeting:496, page:5, category:"shelter", title:"断水避難所の衛生・トイレを優先", detail:"水が出ない避難所では衛生・トイレの課題が深刻で、環境改善の優先順位が高いと共有。", areas:[], pdf:"sources/hinokuni-meetings/20260802火の国会議496回.pdf" },
    { date:"2026-08-02", meeting:496, page:11, category:"welfare", title:"福祉・生活ニーズを連携支援", detail:"DMATとDWATが八代市・氷川町・宇城市を中心に連携し、福祉避難所、施設入所、移送などに対応。買い物支援のニーズも報告。", areas:["八代市","氷川町","宇城市"], pdf:"sources/hinokuni-meetings/20260802火の国会議496回.pdf" },
    { date:"2026-08-03", meeting:497, page:3, category:"housing", title:"ホテル避難の移動を開始", detail:"宿泊支援提供事業で宇土市1件、宇城市1件のホテル移動を報告。受け入れ施設94施設を確保。", areas:["宇土市","宇城市"], pdf:"sources/hinokuni-meetings/20260803火の国会議497回.pdf" },
    { date:"2026-08-03", meeting:497, page:7, category:"children", title:"親子安心ステーションを開設", detail:"1歳未満の子どもを育てる家族と妊婦を対象に、八代市豊原と熊本市城南の助産院各1か所で開設。", areas:["八代市","熊本市"], pdf:"sources/hinokuni-meetings/20260803火の国会議497回.pdf" },
    { date:"2026-08-04", meeting:498, page:2, category:"housing", title:"ホテル避難の受付を拡大", detail:"対象9市町村、受け入れ114施設。8月4日14時時点で申込289件、マッチング済み6件。いずれも事業全体値。", areas:["熊本市","宇土市","宇城市","八代市","氷川町","甲佐町","美里町","御船町","嘉島町"], pdf:"sources/hinokuni-meetings/20260804火の国会議498回.pdf" },
    { date:"2026-08-04", meeting:498, page:3, category:"housing", title:"応急住宅と住宅修理の支援", detail:"宇城市・氷川町で建設型応急住宅の整備を決定。御船町・甲佐町・美里町で賃貸型応急住宅と住宅応急修理の受付を開始。", areas:["宇城市","氷川町","御船町","甲佐町","美里町"], pdf:"sources/hinokuni-meetings/20260804火の国会議498回.pdf" },
    { date:"2026-08-04", meeting:498, page:6, category:"materials", title:"飲料水と配布用品のニーズ", detail:"氷川町で飲料水ニーズを報告。2リットル水を提供する場合は紙コップも必要との意見を共有。", areas:["氷川町"], pdf:"sources/hinokuni-meetings/20260804火の国会議498回.pdf" },
    { date:"2026-08-04", meeting:498, page:8, category:"children", title:"子どもの預かり・居場所支援", detail:"美里町で片付けや仕事の間に子どもを預けたいニーズ、芦北町で子どもの心理的ストレス、八代市で遊び場支援が報告。", areas:["美里町","芦北町","八代市"], pdf:"sources/hinokuni-meetings/20260804火の国会議498回.pdf" },
    { date:"2026-08-04", meeting:498, page:9, category:"access", title:"遠隔手話通訳の利用支援", detail:"宇城市で手話話者4人、氷川町でろう者1人が避難所にいると報告。遠隔手話通訳の利用方法を周囲が支援する必要があると共有。", areas:["宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20260804火の国会議498回.pdf" },
    { date:"2026-08-04", meeting:498, page:12, category:"volunteer", title:"支援団体向け助成情報を共有", detail:"日本財団の助成プログラムと、中央共同募金会の「ボラサポ・令和8年熊本地震」助成公募開始を共有。申請条件・期限は各公式情報の確認が必要。", areas:[], pdf:"sources/hinokuni-meetings/20260804火の国会議498回.pdf" },
    { date:"2026-08-05", meeting:499, page:7, category:"shelter", title:"避難所の食事・衛生・医療備品に課題", detail:"八代市の複数避難所で食事の偏り、手洗い用水、血圧計・体温計・パルスオキシメーター、暑熱下の移動式トイレなどの課題が報告されました。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:7, category:"welfare", title:"避難所の福祉アセスメントを継続", detail:"DWATが八代・宇城・氷川・宇土で福祉的課題を確認し、必要時にショートステイや福祉避難所への搬送を調整しています。", areas:["八代市","宇城市","氷川町","宇土市"], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:8, category:"materials", title:"水なしで食べられる食品・福祉用品のニーズ", detail:"断水地域では水なしで食べられる食品、高齢者施設ではおむつ・おしりふき・とろみ剤・口腔ケア用品の不足が報告されました。", areas:[], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:8, category:"shelter", title:"車中泊ヘルプブックを配布", detail:"トヨタ自動車がグランメッセに冊子を設置し、アイシン九州へ約1,000部、トヨタ自動車九州に約5,000部を用意したと報告しました。", areas:[], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:9, category:"children", title:"グルテンフリー離乳食の寄付予定", detail:"大津町内企業から、ほうれんそう50袋・人参50袋の計100袋（各50g）をKVOADへ寄付予定と報告されました。", areas:["大津町"], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:10, category:"access", title:"外国人の出張相談とこころの支援を検討", detail:"八代・宇城・宇土を訪問。コミュニティに属さない人への到達や、不安・夜間の屋外就寝など見えにくい課題が報告されました。", areas:["八代市","宇城市","宇土市"], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:10, category:"welfare", title:"ペット救護本部を設置", detail:"県獣医師会・熊本市が連携して8月4日に設置し、熊本県獣医師会を窓口にペットの一時預かりを開始しました。", areas:["熊本市"], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:12, category:"housing", title:"緊急修理制度を8月27日まで延長", detail:"住家被害の拡大を防ぐ緊急修理制度について、発災から31日間となる8月27日まで延長と報告されました。", areas:[], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-05", meeting:499, page:13, category:"volunteer", title:"交通費補助・支援団体向け助成を共有", detail:"ボラGO第1回は8月14日正午まで。日本財団、中央共同募金会、KEIRIN、公益推進協会の助成情報が共有されました。条件・期限は各公式情報の確認が必要です。", areas:[], pdf:"sources/hinokuni-meetings/20260805火の国会議499回.pdf" },
    { date:"2026-08-06", meeting:500, page:6, category:"shelter", title:"避難所運営への不満と退所を報告", detail:"食事の量・質、段ボールベッドやシャワーの未提供などへの不満から、避難所を出て車中泊を選ぶ人がいたとDWATから報告されました。個別避難所名は原資料に記載されていません。", areas:[], pdf:"sources/hinokuni-meetings/20260806火の国会議500回.pdf" },
    { date:"2026-08-06", meeting:500, page:7, category:"shelter", title:"車中泊は減少傾向、残る課題を確認", detail:"宇城市では車中泊が減る一方、建物への恐怖、仕事や子どもの校区、情報不足などから継続する人がいると報告。在宅者への情報到達も課題です。", areas:["宇城市"], pdf:"sources/hinokuni-meetings/20260806火の国会議500回.pdf" },
    { date:"2026-08-06", meeting:500, page:8, category:"materials", title:"避難所2か所へ不足物資を搬入", detail:"八代トヨオカ地建アリーナと八代市第四中学校へ、ボディシート、調理用品、食品、子ども用おむつ、湯沸かし保温ポットなどを搬入したと報告されました。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260806火の国会議500回.pdf" },
    { date:"2026-08-06", meeting:500, page:8, category:"access", title:"視覚障害者の生活支援を実施", detail:"断水地域で給水を取りに行けない人など約25人に4日ほどで対応し、水・食料の配送や専門家訪問が可能と共有されました。人数は会議報告時点の概数です。", areas:["宇城市","宇土市","氷川町","八代市"], pdf:"sources/hinokuni-meetings/20260806火の国会議500回.pdf" },
    { date:"2026-08-06", meeting:500, page:9, category:"welfare", title:"ペット同伴避難場所の環境に課題", detail:"八代市トヨオカアリーナではペット同伴避難場所の屋根状態が悪く、空調の効く代替場所や専門的助言が必要と報告されました。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260806火の国会議500回.pdf" },
    { date:"2026-08-06", meeting:500, page:12, category:"volunteer", title:"支援団体向け助成期限を更新", detail:"日本財団は申請期限を8月31日まで延長。中央共同募金会とKEIRINは8月21日締切と共有されました。申請前に各公式情報の最新条件を確認してください。", areas:[], pdf:"sources/hinokuni-meetings/20260806火の国会議500回.pdf" },
    { date:"2026-08-07", meeting:501, page:6, category:"access", title:"物資を取りに行けない在宅避難者を訪問", detail:"八代市日奈久で、車がなく物資を受け取りに行けない人へ物資を届け、支援制度の申請が難しい人を地域包括支援センター等につないだと報告されました。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260807火の国会議501回.pdf" },
    { date:"2026-08-07", meeting:501, page:6, category:"shelter", title:"避難所集約と家財取り出し支援の必要性", detail:"熊本市では拠点避難所への集約が進み、全壊・半壊相当の住家から安全に家財を取り出すための支援団体の協力が必要と共有されました。", areas:["熊本市"], pdf:"sources/hinokuni-meetings/20260807火の国会議501回.pdf" },
    { date:"2026-08-07", meeting:501, page:7, category:"children", title:"子どもの居場所と衛生面の支援を継続", detail:"避難所等で子どもの居場所づくりが進む一方、氷川町の公民館では水遊びの衛生面、八代市鏡小学校では子どもの活動機会が課題として共有されました。", areas:["氷川町","八代市"], pdf:"sources/hinokuni-meetings/20260807火の国会議501回.pdf" },
    { date:"2026-08-07", meeting:501, page:8, category:"access", title:"障害者・外国人への訪問と物資支援", detail:"宇城・氷川・八代で障害のある在宅避難者への物資配布とニーズ調査を実施。外国人向け物資拠点を氷川町と八代市に設け、県外国人サポートセンターと連携すると報告されました。", areas:["宇城市","氷川町","八代市"], pdf:"sources/hinokuni-meetings/20260807火の国会議501回.pdf" },
    { date:"2026-08-07", meeting:501, page:8, category:"materials", title:"災害VC資機材を9市町へ搬入", detail:"県社協と協働する熊本資機材ネットワークが、益城・御船・甲佐・宇土・美里・嘉島・芦北・宇城・氷川へ災害VC用資機材を搬入済みと報告しました。", areas:["益城町","御船町","甲佐町","宇土市","美里町","嘉島町","芦北町","宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20260807火の国会議501回.pdf" },
    { date:"2026-08-07", meeting:501, page:9, category:"housing", title:"応急危険度判定とブルーシート施工を支援", detail:"宇城市では約8,000件を応急危険度判定の対象とし約6割を終了、8月12日の完了を目標と報告。ブルーシート施工の推奨方法をまとめた冊子の周知も依頼されました。", areas:["宇城市"], pdf:"sources/hinokuni-meetings/20260807火の国会議501回.pdf" },
    { date:"2026-08-07", meeting:501, page:4, category:"volunteer", title:"災害VC11か所の活動開始見通しが整う", detail:"芦北町は8月7日、氷川町は8月8日、八代市は8月10日に活動開始。これにより11か所すべてで活動開始済みまたは開始日決定と報告されました。", areas:["芦北町","氷川町","八代市"], pdf:"sources/hinokuni-meetings/20260807火の国会議501回.pdf" },
    { date:"2026-08-08", meeting:502, page:5, category:"volunteer", title:"氷川町災害VCが活動開始", detail:"52人のボランティアが参加し、県内10市町の災害VCが稼働中と報告。前日までの暫定累計は参加2,000人超、依頼1,200件超です。", areas:["氷川町"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-20", meeting:513, page:7, category:"shelter", title:"把握しにくい車中泊・在宅避難者を確認", detail:"車中泊者は減少して見える一方、自宅敷地内など把握しにくい場所に残り、高齢者、外国人技能実習生、大人数世帯などに住まい確保の課題があると報告されました。", areas:["宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20260820火の国会議513回.pdf" },
    { date:"2026-08-21", meeting:514, page:8, category:"materials", title:"氷川町6か所へ1,190食を提供", detail:"8月20日に6団体が6か所へ計1,190食を提供したとPBVから報告されました。", areas:["氷川町"], pdf:"sources/hinokuni-meetings/20260821火の国会議514回.pdf" },
    { date:"2026-08-21", meeting:514, page:13, category:"access", title:"日中に物資を受け取れない世帯などの課題", detail:"氷川町で、ひとり親世帯が日中に支援物資を受け取れないことや、学校・学童再開後の子どもと保護者のストレスが共有されました。", areas:["氷川町"], pdf:"sources/hinokuni-meetings/20260821火の国会議514回.pdf" },
    { date:"2026-08-08", meeting:502, page:6, category:"shelter", title:"避難所集約と家財取り出し支援を共有", detail:"熊本市では拠点避難所への集約後、危険な住家から必要品を取り出す支援が必要。宇土市では8月11日の避難所再編予定が共有されました。", areas:["熊本市","宇土市"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-08", meeting:502, page:7, category:"materials", title:"災害VC資機材を9市町へ搬入", detail:"益城・御船・甲佐・宇土・美里・嘉島・芦北・宇城・氷川へ初動セットを搬入済み。追加要請にも随時対応中です。", areas:["益城町","御船町","甲佐町","宇土市","美里町","嘉島町","芦北町","宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-08", meeting:502, page:7, category:"children", title:"子どもの居場所・学習支援を拡大", detail:"児童養護施設の子どもと職員をキャンプへ招待。嘉島町・美里町で遊び場づくりが進み、県立高校内の学習スペース提供も予定されています。", areas:["嘉島町","美里町"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-08", meeting:502, page:8, category:"welfare", title:"母子健康避難所・感染対策・福祉接続を支援", detail:"宇城市の母子健康避難所に2世帯が避難。新型コロナ事例を踏まえた感染対策、美里町の在宅・車中泊支援、八代市の段ボールベッド活用、氷川町の福祉サービス再接続が共有されました。", areas:["宇城市","美里町","八代市","氷川町"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-08", meeting:502, page:9, category:"access", title:"外国人向け食材配布拠点を案内", detail:"八代市田中西町のアジア・ベトナム食品店で、国籍を問わず食材を配布し、ハラル食も用意しているとの情報が共有されました。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-08", meeting:502, page:9, category:"welfare", title:"被災ペットの一時預かりを受付", detail:"熊本県獣医師会を窓口に、被災ペットの一時預かり受付が開始されたと案内されました。", areas:[], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-08", meeting:502, page:9, category:"housing", title:"家屋保全・緊急修理の支援を前進", detail:"県要請のブルーシート展張は八代市24棟、宇城市18棟。氷川町では緊急修理制度の簡易化した仕組みを実施し、県域の瓦業者による支援準備も報告されました。", areas:["八代市","宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" },
    { date:"2026-08-08", meeting:502, page:10, category:"volunteer", title:"写真洗浄と支援団体向け助成を案内", detail:"八代・氷川の避難所と災害VCへ写真洗浄のチラシを配布。ボラGO、日本財団、中央共同募金会、KEIRIN等の助成・交通費支援情報も共有されました。", areas:["八代市","氷川町"], pdf:"sources/hinokuni-meetings/20260808火の国会議502回.pdf" }
    ,{ date:"2026-09-08", meeting:525, page:6, category:"volunteer", title:"災害VCの残ニーズは八代市約2,400件", detail:"宇城市約1,300件、氷川町約300件、宇土市約160件、熊本市約110件。現地調査人員、平日の参加者、技術系支援が課題。", areas:["八代市","宇城市","氷川町","宇土市","熊本市"], pdf:"sources/hinokuni-meetings/20260908火の国会議525回.pdf" },
    { date:"2026-09-08", meeting:525, page:9, category:"children", title:"被災した子どもの居場所づくりを助成", detail:"民間団体も申請可能。国10分の10、上限500万円。第一次公募は9月15日までで、市町との事前調整が必要。", areas:[], pdf:"sources/hinokuni-meetings/20260908火の国会議525回.pdf" },
    { date:"2026-09-11", meeting:526, page:9, category:"housing", title:"仮設団地で移動店舗販売を開始", detail:"9月15日から氷川町の吉本・鹿島仮設団地で開始予定。仮設の整備・入居状況を見ながら展開。", areas:["氷川町"], pdf:"sources/hinokuni-meetings/20260911火の国会議526回.pdf" },
    { date:"2026-09-11", meeting:526, page:14, category:"housing", title:"解体・修理・賃貸住宅の判断支援が課題", detail:"半壊で解体を選ぶ前の比較、公費解体の部分解体・残置物、賃貸での大家との調整など、専門家につなぐ必要性を共有。", areas:[], pdf:"sources/hinokuni-meetings/20260911火の国会議526回.pdf" },
    { date:"2026-09-15", meeting:527, page:6, category:"volunteer", title:"災害VCは熊本市が週末型へ移行、八代・宇城・氷川は毎日型継続", detail:"熊本市は残ニーズ減で9/22から週末型へ。八代市はSWに各日300人以上受付。累計ボランティア26,134人、完了4,860件。", areas:["熊本市","八代市","宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20260915火の国会議527回.pdf" },
    { date:"2026-09-15", meeting:527, page:8, category:"housing", title:"八代市避難所で住まい意向調査を開始", detail:"避難所14か所の避難者を中心に市が意向調査を開始。次の暮らしへの移行期に生活再建の希望把握と制度案内が重要。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260915火の国会議527回.pdf" },
    { date:"2026-09-15", meeting:527, page:15, category:"housing", title:"公費解体の部分解体ルールと残置物配慮を共有", detail:"登記・構造上別棟なら増築部を残して解体可能。自力で搬出できない思い出の品や貴重品は事業者ができる限り配慮する通知を周知。", areas:[], pdf:"sources/hinokuni-meetings/20260915火の国会議527回.pdf" },
    { date:"2026-09-18", meeting:528, page:7, category:"volunteer", title:"災害VCは美里・御船が閉所し7市町で稼働", detail:"美里町・御船町が9月18日閉所。熊本市は週末型、益城・甲佐は随時型へ移行。累計ボランティア約27,500人。", areas:["美里町","御船町","熊本市","益城町","甲佐町"], pdf:"sources/hinokuni-meetings/20260918火の国会議528回.pdf" },
    { date:"2026-09-18", meeting:528, page:8, category:"shelter", title:"八代市避難所で生活再建の意向調査を継続", detail:"住まいの不安を抱える避難者に対し、関係団体が連携して意向把握と支援制度への接続を推進。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20260918火の国会議528回.pdf" },
    { date:"2026-09-18", meeting:528, page:15, category:"housing", title:"被災住宅相談会を八代・宇土で開催", detail:"建築士による無料相談会を実施。八代市役所（木曜）、宇土市役所（9/28〜）で復旧・耐震・再建の技術相談に対応。", areas:["八代市","宇土市"], pdf:"sources/hinokuni-meetings/20260918火の国会議528回.pdf" },
    { date:"2026-09-22", meeting:529, page:8, category:"children", title:"被災した子どもの放課後活動・学習支援を継続", detail:"児童館支援や移動児童館を展開。宇城市等で小学生向け居場所づくりや学習支援が進められています。", areas:["宇城市"], pdf:"sources/hinokuni-meetings/20260922火の国会議529回.pdf" },
    { date:"2026-09-22", meeting:529, page:11, category:"welfare", title:"不知火体育館でペット同行避難を受入れ", detail:"宇城市不知火体育館で犬・猫の同行避難に対応し、隣接施設で一時預かりデイを運営。八代市等でも個別支援を連携。", areas:["宇城市","八代市"], pdf:"sources/hinokuni-meetings/20260922火の国会議529回.pdf" },
    { date:"2026-09-22", meeting:529, page:13, category:"housing", title:"緊急修理制度の受付期間を全市町村で10/27まで延長", detail:"住宅の緊急修理受付を10月27日まで延長（熊本市除く）。屋根ブルーシート土のうの劣化対策や部分解体ルールを周知。", areas:[], pdf:"sources/hinokuni-meetings/20260922火の国会議529回.pdf" },
    { date:"2026-09-25", meeting:530, page:7, category:"volunteer", title:"災害ボランティア累計3.2万人・熊本市VCは土日型へ", detail:"熊本市VCが9/22から土日型へ移行。八代・宇城・宇土・氷川は毎日型、益城・甲佐は随時型で稼働継続。ボランティア累計32,183人。", areas:["熊本市","八代市","宇城市","宇土市","氷川町"], pdf:"sources/hinokuni-meetings/20260925火の国会議530回.pdf" },
    { date:"2026-09-25", meeting:530, page:11, category:"welfare", title:"被災地障害者センターが活動拠点を開設", detail:"障害種別を問わず県域対応を行う被災地障害者センターが「児童家庭支援センターとら太」へ移転し支援体制を継続。", areas:[], pdf:"sources/hinokuni-meetings/20260925火の国会議530回.pdf" },
    { date:"2026-09-29", meeting:531, page:2, category:"shelter", title:"避難者1,514人に減少・甲佐町と芦北町の避難所が閉鎖", detail:"避難所は32か所（9市町）、避難者は1,514人へ減少。甲佐町と芦北町では指定避難所がすべて閉鎖。", areas:["甲佐町","芦北町","八代市","宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20260929火の国会議531回.pdf" },
    { date:"2026-09-29", meeting:531, page:6, category:"volunteer", title:"甲佐町災害VCが9月30日で閉所決定", detail:"随時型で稼働していた甲佐町災害VCが9月30日閉所。VCボランティア累計は33,743人、平日の参加者減少に対応。", areas:["甲佐町"], pdf:"sources/hinokuni-meetings/20260929火の国会議531回.pdf" },
    { date:"2026-10-02", meeting:532, page:7, category:"housing", title:"公費解体での残置物取り出し合意ルールを共有", detail:"自力で搬出できない残置物は公費解体事業の中で取り出し可能とする運用を確認。可否判断は住民本人が実施。", areas:[], pdf:"sources/hinokuni-meetings/20261002火の国会議532回.pdf" },
    { date:"2026-10-02", meeting:532, page:11, category:"access", title:"八代市で外国人労働者・雇用企業向け相談会を開催へ", detail:"JAやつしろ西部営農購買センターで10月18日に技能実習生や特定技能外国人を対象とした相談会を開催予定。", areas:["八代市","氷川町"], pdf:"sources/hinokuni-meetings/20261002火の国会議532回.pdf" },
    { date:"2026-10-06", meeting:533, page:2, category:"shelter", title:"避難者1,283人に減少・八代トヨオカアリーナへ集約受入れへ", detail:"避難所は24か所、避難者は1,283人へ減少（熊本市除く）。トヨオカアリーナが3避難所からの集約先となり10/11〜14で受入れ準備、10/15〜18で引っ越し受入れを実施。", areas:["八代市","宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20261006火の国会議533回.pdf" },
    { date:"2026-10-06", meeting:533, page:6, category:"welfare", title:"13市町で地域支え合いセンター設置準備・県社協が支援へ", detail:"発災前から生活課題のあった世帯の顕在化に対応し13市町で支え合いセンターを設置予定。県社協がアドバイザー派遣を推進。VCボランティア累計は約3.6万人。", areas:[], pdf:"sources/hinokuni-meetings/20261006火の国会議533回.pdf" },
    { date:"2026-10-06", meeting:533, page:12, category:"housing", title:"公費解体での部分解体判断基準を共有", detail:"登記簿上別棟または構造上別棟と判断できる場合は増築部分を残し母屋のみの公費解体が可能とする環境省見解を共有。", areas:["八代市","宇城市"], pdf:"sources/hinokuni-meetings/20261006火の国会議533回.pdf" },
    { date:"2026-10-09", meeting:534, page:6, category:"volunteer", title:"益城町災害VCが閉所、4市町の毎日型は継続", detail:"益城町災害VCは10月9日に閉所。八代市・宇土市・宇城市・氷川町は毎日型で活動を継続し、残ニーズは4市町で計2,203件、完了進捗率78%と報告されました。", areas:["益城町","八代市","宇土市","宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20261009火の国会議534回.pdf" },
    { date:"2026-10-09", meeting:534, page:7, category:"welfare", title:"地域支え合いセンターの初回情報共有会議を開催", detail:"13市町の設置・準備状況を共有。宇土市は10月17日開所予定で、人材確保・育成や対象世帯の基準、被災高齢者等把握事業との連携が課題です。", areas:["宇土市"], pdf:"sources/hinokuni-meetings/20261009火の国会議534回.pdf" },
    { date:"2026-10-09", meeting:534, page:11, category:"housing", title:"繰り返す屋根修理と歴史的建造物の再建判断を共有", detail:"屋根シートの張り直しなど繰り返すニーズを確認。築50年以上の歴史的建造物は復旧支援制度の可能性があるため、解体を急がず専門家へ相談するよう案内されました。", areas:["八代市","宇城市"], pdf:"sources/hinokuni-meetings/20261009火の国会議534回.pdf" },
    { date:"2026-10-13", meeting:535, page:6, category:"volunteer", title:"宇土市の災害ごみ仮置き場再開に合わせ運搬支援", detail:"宇土市の仮置き場が10月14日から1週間再開するため、災害VCが運搬ニーズに対応。地域支え合いセンターは10月17日頃の開所予定です。", areas:["宇土市"], pdf:"sources/hinokuni-meetings/20261013火の国会議535回.pdf" },
    { date:"2026-10-13", meeting:535, page:6, category:"volunteer", title:"宇城市はボランティア依頼受付を10月31日で終了予定", detail:"宇城市災害VCは10月31日で依頼受付を終了予定。氷川町はローラー調査で新規ニーズを掘り起こし、10月17日から活動を再開します。", areas:["宇城市","氷川町"], pdf:"sources/hinokuni-meetings/20261013火の国会議535回.pdf" },
    { date:"2026-10-13", meeting:535, page:9, category:"children", title:"被災した学校備品の廃棄手続きを確認", detail:"市町村立学校は市長部局と設置者が協議して処理方針を決め、県立学校は廃棄物ごとに担当部署が異なるとの県確認が共有されました。", areas:[], pdf:"sources/hinokuni-meetings/20261013火の国会議535回.pdf" },
    { date:"2026-10-13", meeting:535, page:10, category:"access", title:"氷川町で障害のある被災者向けSOSチラシを配布", detail:"被災地障害者センターが氷川町でSOSチラシの配布を開始。障害種別を問わず県域で相談・支援を受け付けています。", areas:["氷川町"], pdf:"sources/hinokuni-meetings/20261013火の国会議535回.pdf" },
    { date:"2026-10-16", meeting:536, page:6, category:"volunteer", title:"災害VCの残ニーズ減少に伴い週末運営等の移行を検討", detail:"八代市・宇城市・宇土市・氷川町で災害VCが稼働（累計3.9万人）。宇土市は高齢者把握事業で6,500世帯の一巡目を終え11月15日受付終了予定、氷川町や宇土市は週末・隔日型への移行を検討しています。", areas:["八代市","宇城市","宇土市","氷川町"], pdf:"sources/hinokuni-meetings/20261016火の国会議536回.pdf" },
    { date:"2026-10-16", meeting:536, page:8, category:"shelter", title:"八代トヨオカアリーナへ3避難所が集約", detail:"八代市では大アリーナ修繕完了に伴い3避難所が集約。入居を機に4割が帰宅し6割が避難所へ移動しました。10月15日には八代市地域支え合いセンターが開所しました。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20261016火の国会議536回.pdf" },
    { date:"2026-10-16", meeting:536, page:12, category:"housing", title:"被災家屋のカビ対策と修復説明会の日程を案内", detail:"浸水や雨漏り家屋のカビ対策として換気指導や技術系NPO連携を共有。建物を解体せず修復する勉強会・相談会を宇城・八代・氷川で開催予定です。", areas:["宇城市","八代市","氷川町"], pdf:"sources/hinokuni-meetings/20261016火の国会議536回.pdf" },
    { date:"2026-10-20", meeting:537, page:6, category:"volunteer", title:"熊本市災害VCが閉所、4市町で技術系残ニーズ対応が続く", detail:"熊本市災害VCが10月18日に閉所し八代・宇城・宇土・氷川の4市町が継続（ボランティア累計4.1万人、進捗率91%）。マッチング困難事案や屋根シート・ブロック塀等の技術系支援が共通課題です。", areas:["熊本市","八代市","宇城市","宇土市","氷川町"], pdf:"sources/hinokuni-meetings/20261020火の国会議537回.pdf" },
    { date:"2026-10-20", meeting:537, page:10, category:"welfare", title:"八代市で外国人被災者相談会を開催・155名が来場", detail:"熊本県外国人サポートセンターが八代市で相談会を実施。生活物資や損壊家電支援の要望が多く寄せられ、今後は地域支え合いセンターの戸別訪問へつなぐ方針です。", areas:["八代市"], pdf:"sources/hinokuni-meetings/20261020火の国会議537回.pdf" },
    { date:"2026-10-20", meeting:537, page:11, category:"housing", title:"応急修理制度の高額見積・支払い済みトラブルに注意喚起", detail:"応急修理制度窓口より、事前申請前に支払い済みとなり対象外となる事例や高額見積もりのトラブルが共有され、工務店契約前の相談が呼びかけられました。", areas:["宇城市","八代市"], pdf:"sources/hinokuni-meetings/20261020火の国会議537回.pdf" },
    { date:"2026-10-23", meeting:538, page:7, category:"volunteer", title:"災害VCから地域支え合いセンターへの移行を進める", detail:"八代・宇城・宇土・氷川の4市町で災害VCが稼働。宇土市は10月27日まで毎日型、その後は日曜・月曜に運営予定で、地域支え合いセンターは11月の本格稼働に向け人材育成と訪問体制を整えています。", areas:["八代市","宇城市","宇土市","氷川町"], pdf:"sources/hinokuni-meetings/20261023火の国会議538回.pdf" },
    { date:"2026-10-23", meeting:538, page:9, category:"shelter", title:"車中・軒先避難後も住まいと将来不安が継続", detail:"調査では車中・軒先避難を選ぶ理由が住宅損傷、余震、家族・ペット、仕事など複合的で、避難終了後も住まい確保、自宅改修、経済負担への継続支援が必要と報告されました。", areas:[], pdf:"sources/hinokuni-meetings/20261023火の国会議538回.pdf" },
    { date:"2026-10-23", meeting:538, page:10, category:"housing", title:"仮設住宅14団地へ移動販売を展開", detail:"生協くまもとが氷川町・宇城市・八代市の建設型仮設住宅14団地で火曜・木曜の移動販売を実施し、11月以降の団地増加にも対応する予定です。", areas:["氷川町","宇城市","八代市"], pdf:"sources/hinokuni-meetings/20261023火の国会議538回.pdf" },
    { date:"2026-10-23", meeting:538, page:13, category:"housing", title:"被災家屋の修復方法・資金を学ぶ無料相談会を4会場で開催", detail:"解体を決める前に修復技術、再生事例、資金支援を専門家へ相談できる勉強会を、宇城市（10/31）、八代市（11/1・11/13）、氷川町（11/2）で開催。各会場で無料の個別相談・現地調査受付も行います。", areas:["宇城市","八代市","氷川町"], pdf:"sources/hinokuni-meetings/20261023火の国会議538回.pdf" },
    { date:"2026-10-27", meeting:539, page:6, category:"volunteer", title:"八代市災害VCが11月13日から週末開所へ移行予定", detail:"八代市災害VCは11月1日（日）まで毎日稼働し、11月2日〜12日の活動休止を経て11月13日（金）から金・土・日・祝のみ開所へ移行予定です。宇城市は週5日、宇土市は土日祝、氷川町は金土日祝で稼働を継続しています。", areas:["八代市","宇城市","宇土市","氷川町"], pdf:"sources/hinokuni-meetings/20261027火の国会議539回.pdf" },
    { date:"2026-10-27", meeting:539, page:5, category:"volunteer", title:"ボランティア車両の高速無料措置は2027年1月末まで延長手続き中", detail:"災害ボランティア車両の高速道路無料措置（当初10月31日まで）について、熊本県の調整により2027年1月末まで3か月の延長手続きが進められています。押印サテライトは11月1日より宇城市松橋町のYNF事務所へ移転します。", areas:[], pdf:"sources/hinokuni-meetings/20261027火の国会議539回.pdf" },
    { date:"2026-10-27", meeting:539, page:4, category:"housing", title:"建設型仮設住宅が1,043戸へ進捗、八代・氷川で2階建て住宅も建設", detail:"建設型応急住宅は7市町34団地1,043戸となり、完成は17団地。八代市鏡町・宇土市浦田・美里町町営球場仮設等で入居が進み、八代市植柳上・海士江、氷川町新村では県内初の2階建て仮設が建設されています。", areas:["八代市","宇土市","宇城市","氷川町","美里町"], pdf:"sources/hinokuni-meetings/20261027火の国会議539回.pdf" },
    { date:"2026-10-27", meeting:539, page:10, category:"access", title:"被災地障害者センターが移転、在宅被災障害者の支援連携を強化", detail:"きょうされん熊本支部が被災地障害者センターを児童家庭支援センターとら太へ移転。一部損壊等で在宅避難を続ける障害者の生活再建や就労継続に向け、地域支え合いセンターとの情報共有が進められています。", areas:[], pdf:"sources/hinokuni-meetings/20261027火の国会議539回.pdf" }
  ],
  metrics: [
    { key: "evacuees", label: "避難者", unit: "人", color: "#e45e35" },
    { key: "shelters", label: "避難所", unit: "か所", color: "#d39b2b" },
    { key: "outages", label: "停電・受付", unit: "件／戸", color: "#3b8a78" },
    { key: "waterOutages", label: "断水", unit: "戸", color: "#2d79a8" },
    { key: "homes", label: "住家被害（把握・推定）", unit: "棟", color: "#6577a6" }
  ],
  days: [
    {
      date: "2026-07-29", meeting: 492, disasterDay: 2, attendees: 499,
      pdf: "sources/hinokuni-meetings/20260729火の国会議.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "天草市", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 80, deaths: 12, evacuees: 8886, shelters: 432, outages: 34880, homes: null },
      topics: ["被害", "避難", "ライフライン", "支援"],
      headline: "県内21市町村に災害救助法を適用",
      summary: "避難所432か所に8,886人。大規模な停電・断水が続くなか、各地で災害ボランティアセンターの立ち上げ準備が始まりました。",
      actions: ["14市町で給水所を設置", "災害VCの立ち上げ見込みを共有", "避難所・福祉避難所のニーズ把握を開始"],
      note: "住家被害は調査中。氷川町では17時時点で全壊125戸との報告。"
    },
    {
      date: "2026-07-30", meeting: 493, disasterDay: 3, attendees: 253,
      pdf: "sources/hinokuni-meetings/20260730火の国会議493回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "益城町", "甲佐町", "津奈木町"],
      stats: { injured: 120, deaths: 34, evacuees: 9450, shelters: 406, outages: 18910, homes: null },
      topics: ["被害", "避難", "ライフライン", "ボランティア"],
      headline: "11か所で災害VC設置の見込み",
      summary: "避難者は9,450人に増加。一方、停電戸数は前日からおよそ半減しました。各市町村でボランティア受け入れ体制の具体化が進みました。",
      actions: ["高速道路の無料措置を開始", "宇城・御船・益城などで災害VCの開設日程を調整", "生活用水・入浴支援のニーズを調査"],
      note: "避難者数には把握できている車中泊者を含む。住家被害は調査中。"
    },
    {
      date: "2026-07-31", meeting: 494, disasterDay: 4,
      pdf: "sources/hinokuni-meetings/20260731火の国会議494回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町"],
      stats: { injured: 131, deaths: 35, evacuees: 9134, shelters: 374, outages: 1590, homes: 1507 },
      topics: ["被害", "避難", "ライフライン", "ボランティア", "入浴"],
      headline: "住家被害の判定が進み、1,507棟を確認",
      summary: "停電は約1,590戸まで改善。住家被害の把握が進む一方、避難生活の長期化を見据えた入浴・子ども・福祉支援が課題として共有されました。",
      actions: ["火の君文化会館で入浴支援を開始", "熊本市・宇土市などの災害VC日程を具体化", "八代市の福祉避難所開設を完了"],
      note: "住家被害は現在判定分。今後の調査により増える可能性があります。"
    },
    {
      date: "2026-08-01", meeting: 495, disasterDay: 5, attendees: 210,
      pdf: "sources/hinokuni-meetings/20260801火の国会議495回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "益城町", "甲佐町", "氷川町"],
      stats: { injured: 139, deaths: 36, evacuees: 9068, shelters: 218, outages: 1545, homes: 3429 },
      topics: ["被害", "避難", "ライフライン", "物資", "ボランティア"],
      headline: "支援ニーズのマッチングが本格化",
      summary: "避難所数が218か所へ減少。飲料水、衛生用品、簡易トイレ、段ボールベッドなど、具体的な物資・設備ニーズの調整が進みました。",
      actions: ["宇土市災害VCの開所準備", "物資ニーズをSEMA・EDAN等と調整", "断水地域で水を運べない世帯への支援を実施"],
      note: "停電値は『送電されているが停電している』事故受付数で、前日までの停電戸数とは定義が異なります。"
    },
    {
      date: "2026-08-02", meeting: 496, disasterDay: 6, attendees: 194,
      pdf: "sources/hinokuni-meetings/20260802火の国会議496回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "益城町", "甲佐町", "氷川町"],
      stats: { injured: 152, deaths: 38, evacuees: 8556, shelters: 206, outages: 536, homes: 4042 },
      topics: ["被害", "避難", "断水", "住まい", "ボランティア"],
      headline: "避難者は8,556人、住まいの支援へ",
      summary: "避難者はピーク時から894人減少。断水は46,700戸で継続し、衛生・トイレ環境が優先課題に。宿泊、入浴、応急住宅の支援が動き始めました。",
      actions: ["宇土市災害VCが開所、翌日活動開始", "4市町で宿泊支援提供事業を決定", "賃貸型応急住宅・住宅応急修理の窓口を順次開設"],
      note: "住家被害4,042棟は現在判定分。断水は熊本市、宇城市、甲佐町、八代市、氷川町の計。"
    },
    {
      date: "2026-08-03", meeting: 497, disasterDay: 7, attendees: 258,
      pdf: "sources/hinokuni-meetings/20260803火の国会議497回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 157, deaths: 38, evacuees: 8383, shelters: 162, outages: 85, homes: 12024, waterOutages: 45280 },
      topics: ["被害", "避難", "断水", "宿泊", "ボランティア", "気象"],
      headline: "ホテル避難の受付と災害VC活動が拡大",
      summary: "避難者は8,383人、避難所は162か所へ減少。ホテル避難の受付が始まり、熊本・宇土・御船などで災害ボランティアセンターの活動が進みました。",
      actions: ["ホテル避難の受け入れ94施設を確保", "宇土市・御船町で災害VC活動を開始", "台風接近を見据え土砂災害・強風・熱中症への注意を共有"],
      note: "住家被害はこの日から推定値で、前日までの現在判定分とは定義が異なります。停電値は事故受付数です。"
    },
    {
      date: "2026-08-04", meeting: 498, disasterDay: 8,
      pdf: "sources/hinokuni-meetings/20260804火の国会議498回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 161, deaths: 38, evacuees: 7646, shelters: 146, outages: null, outageStatus: "おおむね解消", homes: 13393, waterOutages: 44380, waterOutageAreas: ["宇城市", "甲佐町", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "宿泊", "ボランティア"],
      headline: "停電はおおむね解消、応急住宅整備へ",
      summary: "停電はおおむね解消し、避難者は7,646人まで減少。一方で断水は44,380戸で続き、ホテル避難、応急住宅、災害ボランティア活動が本格化しています。",
      actions: ["ホテル避難の受け入れを114施設へ拡大", "宇城市・氷川町で最初の建設型応急住宅整備を決定", "熊本市・美里町・甲佐町で災害VC活動を開始"],
      note: "住家被害13,393棟は推定値。停電は会議資料の表現どおり『おおむね解消』で、0件とは扱っていません。"
    },
    {
      date: "2026-08-05", meeting: 499, disasterDay: 9, attendees: 217,
      pdf: "sources/hinokuni-meetings/20260805火の国会議499回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 181, deaths: 38, evacuees: 7155, shelters: 133, outages: null, outageStatus: "おおむね解消", homes: 14562, waterOutages: 43710, waterOutageAreas: ["宇城市", "甲佐町", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "宿泊", "ボランティア", "避難所環境"],
      headline: "避難者7,155人、現場ニーズの具体化が進む",
      summary: "避難者は7,155人、避難所は133か所へ減少しました。断水は43,710戸で継続。ホテル避難の申込増加、災害VCの本格化とともに、避難所の食事・衛生・医療備品など具体的な課題が報告されています。",
      actions: ["ホテル避難の受け入れを127施設へ拡大", "宇城市で個人宅ニーズ受付を開始", "緊急修理制度を8月27日まで延長"],
      note: "人的被害181人は死亡38人を含む会議資料の総数。住家被害14,562棟は推定値。停電は前日の会議資料の『おおむね解消』を継承し、0件とは扱っていません。"
    },
    {
      date: "2026-08-06", meeting: 500, disasterDay: 10, attendees: 191,
      pdf: "sources/hinokuni-meetings/20260806火の国会議500回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 184, deaths: 38, evacuees: 6721, shelters: 125, outages: null, outageStatus: "おおむね解消", homes: 15697, waterOutages: 36880, waterOutageAreas: ["宇城市", "甲佐町", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "宿泊", "ボランティア", "避難所環境", "要配慮者"],
      headline: "避難者6,721人、在宅・車中泊への支援が課題に",
      summary: "避難者は6,721人、避難所は125か所へ減少し、断水は36,880戸で継続しています。ホテル避難と応急住宅整備が進む一方、避難所運営への不満、在宅・車中泊者への情報、要配慮者支援が報告されました。",
      actions: ["ホテル避難の受け入れを134施設へ拡大", "宇城・氷川・熊本で建設型応急住宅を整備", "八代市災害VCの8月10日活動開始を決定"],
      note: "人的被害184人は死亡38人を含む会議資料の総数。住家被害15,697棟は推定値。PDF表紙は日時を2026年8月5日と記載していますが、ファイル名と本文の県資料・事業実績が8月6日時点のため、本サイトでは8月6日の記録として掲載します。参加者は現地20人、オンライン174人に対し、原資料の合計欄は191人です。"
    },
    {
      date: "2026-08-07", meeting: 501, disasterDay: 11, attendees: 167,
      pdf: "sources/hinokuni-meetings/20260807火の国会議501回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 200, deaths: 38, evacuees: 6651, shelters: 125, outages: null, outageStatus: "おおむね解消", homes: 17306, waterOutages: 36730, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "宿泊", "ボランティア", "在宅避難", "子ども", "要配慮者"],
      headline: "避難者6,651人、在宅・要配慮者支援を具体化",
      summary: "避難者は6,651人、避難所は125か所。断水は36,730戸で続く一方、ホテル避難の申込みは868件となり、在宅避難者、子ども、障害者、外国人への訪問・物資支援が具体化しています。",
      actions: ["ホテル避難の受入施設を140施設へ拡大", "災害VC11か所すべての活動開始見通しを確認", "障害者・外国人向け物資拠点と訪問支援を展開"],
      note: "人的被害200人は死亡38人を含む会議資料の総数。住家被害17,306棟は推定値。PDF表紙の日時は2026年8月5日と記載されていますが、ファイル名と本文の情報時点が8月7日のため、本サイトでは8月7日の記録として掲載します。"
    },
    {
      date: "2026-08-08", meeting: 502, disasterDay: 12, attendees: 99,
      pdf: "sources/hinokuni-meetings/20260808火の国会議502回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 208, deaths: 39, evacuees: 6355, shelters: 118, outages: null, outageStatus: "おおむね解消", homes: 18791, waterOutages: 34780, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "宿泊", "ボランティア", "子ども", "要配慮者", "家屋保全"],
      headline: "避難者6,355人、地域別の生活再建支援が進む",
      summary: "避難所は118か所、避難者は6,355人へ減少し、断水は34,780戸で継続しています。氷川町災害VCが活動を開始し、避難所再編、応急住宅、子ども・要配慮者・家屋保全への支援が進みました。",
      actions: ["氷川町災害VCが52人で活動開始", "ホテル避難の受入施設を148施設へ拡大", "宇城・氷川・美里・熊本で建設型応急住宅を整備・予定"],
      note: "人的被害208人は死亡39人を含む会議資料の総数。住家被害18,791棟は推定値。断水34,780戸は宇城市・八代市・氷川町の3市町合計で、市町別戸数は原資料に記載されていません。"
    },
    {
      date: "2026-08-10", meeting: 503, disasterDay: 14, attendees: 176,
      pdf: "sources/hinokuni-meetings/20260810火の国会議503回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 211, deaths: 39, evacuees: 6108, shelters: 97, outages: null, outageStatus: "おおむね解消", homes: 21815, waterOutages: 34040, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "ボランティア", "子ども", "要配慮者", "家屋保全", "制度"],
      headline: "県内全市町村へ生活再建支援法を適用、全11災害VCが活動開始",
      summary: "避難所は97か所、避難者は6,108人へ減少し、断水は34,040戸で継続しています。県内全市町村への被災者生活再建支援法の適用が決まり、八代市の開始により11市町すべての災害VCが活動を開始しました。",
      actions: ["県内全市町村へ被災者生活再建支援法を適用", "八代市災害VCが78人で活動を開始", "応急住宅・住宅修理の受付地域を拡大"],
      note: "人的被害211人は死亡39人を含む会議資料の総数。住家被害の総数欄は12,815棟と記載されていますが、内訳（全壊699、大規模半壊20、半壊1,025、一部破損7,974、未確定12,097）の合計と同日の熊本県公式集計はいずれも21,815棟のため、21,815棟として整理しています。断水34,040戸は宇城市・八代市・氷川町の3市町合計です。"
    },
    {
      date: "2026-08-11", meeting: 504, disasterDay: 15, attendees: 104,
      pdf: "sources/hinokuni-meetings/20260811火の国会議504回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 392, deaths: 39, evacuees: 3714, shelters: 89, outages: null, outageStatus: "おおむね解消", homes: 23404, waterOutages: 33300, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "ボランティア", "子ども", "要配慮者", "家屋保全", "制度"],
      headline: "避難者3,714人、避難所環境と生活再建の支援を継続",
      summary: "避難所は89か所、避難者は3,714人となり、断水は33,300戸で継続しています。避難所の通信・洗濯環境、子どもや要配慮者、家屋保全など、生活再建に向けた個別課題が共有されました。",
      actions: ["はくおうIIの入浴・休憩利用を再開", "避難所の通信・洗濯環境の改善を調整", "ブルーシート施工前の被害写真記録を周知"],
      note: "人的被害392人は死亡39人を含む会議資料の総数。住家被害23,404棟は推定値。表紙は現地19人・オンライン96人に対して合計104人と記載されており、日別一覧では原資料の合計欄を採用しています。"
    },
    {
      date: "2026-08-12", meeting: 505, disasterDay: 16, attendees: 157,
      pdf: "sources/hinokuni-meetings/20260812火の国会議505回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 392, deaths: 39, evacuees: 3714, shelters: 89, outages: null, outageStatus: "おおむね解消", homes: 23404, waterOutages: 33300, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["避難", "断水", "食事", "住まい", "子ども", "要配慮者", "外国人", "家屋保全"],
      headline: "避難所・在宅避難者の食事、水、衛生環境を重点共有",
      summary: "8月11日時点の県集計を継続掲載。避難所の通信・シャワー、在宅避難者を含む食事支援、断水地域の高齢者施設、乳児院や外国人への支援課題が共有されました。",
      actions: ["氷川町避難所のモバイルルーター運用を確認", "熊本市3避難所へシャワーを設置", "断水地域の高齢者施設と乳児院の状況把握を進める"],
      note: "被害統計は8月11日時点の第21回熊本県災害対策本部会議資料。人的被害392人は死亡39人を含み、住家被害23,404棟は推定値です。"
    },
    {
      date: "2026-08-13", meeting: 506, disasterDay: 17, attendees: 135,
      pdf: "sources/hinokuni-meetings/20260813火の国会議506回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 393, deaths: 39, evacuees: 3684, shelters: 82, outages: null, outageStatus: "おおむね解消", homes: 28203, waterOutages: 27760, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "食事", "子ども", "物資", "要配慮者", "家屋保全"],
      headline: "断水は27,760戸へ減少、支援情報を地域へ届ける課題を共有",
      summary: "避難所は82か所、避難者は3,684人、断水は27,760戸となりました。物資が初めて届いたという住民の声や、罹災証明を取得しにくい要配慮者など、制度・支援情報の周知課題が共有されました。",
      actions: ["住家被害認定調査と罹災証明交付の進捗を共有", "氷川町の炊き出し調整窓口を案内", "巡回支援時に公的支援情報も届けるよう推奨"],
      note: "人的被害393人は死亡39人を含む会議資料の総数。住家被害28,203棟は推定値。断水27,760戸は宇城市・八代市・氷川町の3市町合計です。"
    },
    {
      date: "2026-08-14", meeting: 507, disasterDay: 18, attendees: 112,
      pdf: "sources/hinokuni-meetings/20260814火の国会議507回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 393, deaths: 39, evacuees: 3684, shelters: 82, outages: null, outageStatus: "おおむね解消", homes: 28203, waterOutages: 27760, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["避難", "断水", "住まい", "食事", "子ども", "物資", "要配慮者", "ペット", "家屋保全"],
      headline: "複合的な生活課題と、支援情報の確実な伝達を確認",
      summary: "県災害対策本部が未開催のため、被害統計は8月13日時点を掲載。避難所の食事、断水地域の施設、子ども、ペット同伴世帯、危険度判定後の家屋対応など複合的な課題が共有されました。",
      actions: ["避難所の食事供給状況を再確認", "ペット同伴で住まいに困る要配慮世帯を支援につなぐ", "応急危険度判定結果を市町村・支援団体へ共有するよう提言"],
      note: "本日は熊本県災害対策本部会議が未開催のため、人的被害・住家被害・避難・断水は8月13日時点の第22回会議資料を再掲しています。"
    },
    {
      date: "2026-08-15", meeting: 508, disasterDay: 19, attendees: 130,
      pdf: "sources/hinokuni-meetings/20260815火の国会議508回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "上天草市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: {
        injured: 393, deaths: 39,
        evacuees: 3205, shelters: 80,
        outages: null, outageStatus: "おおむね解消",
        homes: 30894, waterOutages: 26450,
        waterOutageAreas: ["宇城市", "八代市", "氷川町"]
      },
      topics: ["被害", "避難", "断水", "住まい", "証明", "食事", "子ども", "物資", "要配慮者", "ペット", "家屋保全", "ボランティア"],
      headline: "生活再建支援金が全市町村に適用、応急危険度判定は終了",
      summary: "避難者は3,205人まで減少し、断水は8月末を目途に解消の見込みが示されました。被災者生活再建支援法が県内全市町村に適用され、応急危険度判定は8月12日で終了。一方、水道未契約の井戸水世帯の断水が統計に表れていない問題が報告されました。",
      actions: [
        "被災者生活再建支援金の申請窓口を準備が整った市町村から順次開設",
        "8月17日に県のホテル等避難者健康観察コールセンターを開設",
        "災害ごみ集積場の混雑解消に向け開場時間の延長・変更を調整"
      ],
      note: "避難所80か所・避難者3,205人は11市町の合計で、7月30日のピーク時は26市町村9,450人でした。断水26,450戸には水道契約のない井戸水世帯が含まれておらず、八代市松崎町では約200世帯が公式統計外で影響を受けていると報告されています。"
    },
    {
      date: "2026-08-16", meeting: 509, disasterDay: 20, attendees: 90,
      pdf: "sources/hinokuni-meetings/20260816火の国会議509回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "上天草市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: {
        injured: 393, deaths: 39,
        evacuees: 3205, shelters: 80,
        outages: null, outageStatus: "おおむね解消",
        homes: 30894, waterOutages: 26450,
        waterOutageAreas: ["宇城市", "八代市", "氷川町"]
      },
      topics: ["ボランティア", "避難", "断水", "住まい", "証明", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "災害ボランティアセンターへ県外ブロックの応援派遣が始まる",
      summary: "8月16日から県外ブロックの応援職員が4市町の災害ボランティアセンターに入りました。熊本市は8月14日に復興総室を設置し、罹災証明の交付後の手続きをまとめて受けられる窓口を南区に置く方向で調整しています。被害統計は8月15日時点の県資料を引き続き掲載しています。",
      actions: [
        "熊本市・八代市・宇城市・氷川町の災害VCが県外ブロックの応援を受け入れ",
        "熊本市が復興総室を設置し、ワンストップ窓口を南区に置く方向で調整",
        "宇土市の一部地域で応急危険度判定が未実施のため、県へ調査区域の見直しを要請する方針を確認"
      ],
      note: "議事録が引用しているのは8月15日14時時点の第23回熊本県災害対策本部会議資料で、前日の第508回と同じ数値です。断水26,450戸には水道契約のない井戸水世帯は含まれていません。"
    },
    {
      date: "2026-08-17", meeting: 510, disasterDay: 21, attendees: 102,
      pdf: "sources/hinokuni-meetings/20260817火の国会議510回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "上天草市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: {
        injured: 396, deaths: 39,
        evacuees: 3053, shelters: 70,
        outages: null, outageStatus: "おおむね解消",
        homes: 31951, waterOutages: 7380,
        waterOutageAreas: ["宇城市", "八代市", "氷川町"]
      },
      topics: ["被害", "断水", "避難", "住まい", "証明", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "断水が26,450戸から7,380戸へ、避難所は70か所に",
      summary: "断水が7,380戸まで減り、避難所は70か所・避難者は3,053人となりました。一方で宇城市小川地区では断水が続き、洗濯や入浴ができず川で行水している方がいると報告されています。ホテル避難はマッチング323件・727人に増え、辞退240件も記録されました。",
      actions: [
        "8月30日に氷川町で外国から来た方のための出張相談会を開催",
        "災害ごみ仮置場の運用を環境省・熊本県社協・KVOADで協議",
        "断水が続く地域向けに500〜1,000Lの給水タンクの提供を呼びかけ"
      ],
      note: "議事録の見出しは8月15日・第23回災害対策本部会議ですが、掲載された数値は県が公表した8月17日14時時点（第24回）と一致します。半壊1,163棟だけは内訳の合計が住家被害31,951棟に合わず、県の同時点の資料では1,268棟です。"
    },
    {
      date: "2026-08-18", meeting: 511, disasterDay: 22, attendees: 95,
      pdf: "sources/hinokuni-meetings/20260818火の国会議511回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "上天草市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: {
        injured: 396, deaths: 39,
        evacuees: 3053, shelters: 70,
        outages: null, outageStatus: "おおむね解消",
        homes: 31951, waterOutages: 7380,
        waterOutageAreas: ["宇城市", "八代市", "氷川町"]
      },
      topics: ["避難", "断水", "住まい", "子ども", "物資", "要配慮者", "外国人", "家屋保全", "ボランティア"],
      headline: "避難所を生活の場に戻す運営と、障害のある方の相談窓口",
      summary: "八代市の主要2避難所で熊本YMCAが運営支援を始めました。10年前の避難所運営の経験者から、避難者が日常を取り戻し、地域へ温かく送り出せる関係をつくる運営の考え方が共有されました。障害種別を問わず相談を受ける被災地障害者センターも立ち上がっています。",
      actions: [
        "八代市の主要2避難所で熊本YMCAが運営支援を開始",
        "被災地障害者センターが障害種別を問わず相談を受付",
        "災害VCの敷地内に専用の災害ごみ仮置場を設ける案を検討"
      ],
      note: "被害統計は8月17日14時時点の第24回熊本県災害対策本部会議資料。人的被害396人は死亡39人を含む総数で、住家被害31,951棟は推定値、断水7,380戸は宇城市・八代市・氷川町の3市町合計です。"
    },
    {
      date: "2026-08-19", meeting: 512, disasterDay: 23, attendees: 96,
      pdf: "sources/hinokuni-meetings/20260819火の国会議512回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "上天草市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: {
        injured: 399, deaths: 39,
        evacuees: 2966, shelters: 69,
        outages: null, outageStatus: "おおむね解消",
        homes: 33769, waterOutages: 4890,
        waterOutageAreas: ["宇城市", "八代市", "氷川町"]
      },
      topics: ["被害", "避難", "断水", "住まい", "証明", "ボランティア", "車中泊", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "断水は4,890戸へ、ボランティア参加は累計1万人を超える",
      summary: "断水は宇城・八代・氷川の3市町で4,890戸、避難者は2,966人となりました。災害ボランティアの参加は累計1万人を超えた一方、八代市では残るニーズが2,000件を超え、長期的な運営が見込まれています。",
      actions: [
        "8月20日から車中泊健康相談ダイヤルを開設",
        "八代市・宇土市・宇城市・氷川町の災害VCは長期的な運営を見込む",
        "宇城市のコンビニ2店舗と災害VCへ自律型トイレ支援を決定"
      ],
      note: "被害統計は8月19日の第25回熊本県災害対策本部会議資料。人的被害399人は死亡39人を含む総数で、住家被害33,769棟は推定値、断水4,890戸は宇城市・八代市・氷川町の3市町合計です。"
    },
    {
      date: "2026-08-20", meeting: 513, disasterDay: 24, attendees: 95,
      pdf: "sources/hinokuni-meetings/20260820火の国会議513回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "上天草市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 399, deaths: 39, evacuees: 2966, shelters: 69, outages: null, outageStatus: "おおむね解消", homes: 33769, waterOutages: 4890, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["避難", "断水", "住まい", "証明", "ボランティア", "車中泊", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "見えにくい避難者の住まい確保と長期支援を共有",
      summary: "県の被害統計は8月19日時点を継続掲載しました。車中泊者は減ったように見える一方、自宅敷地内などに残る人は把握しにくく、高齢者、外国人技能実習生、大人数世帯などに住まい確保の課題があると報告されました。",
      actions: ["熊本市災害VCを8月24日から南区拠点へ集約", "関東ブロックが8月22日から宇土市災害VCを支援", "8月30日に氷川町で多言語相談会を開催"],
      note: "被害統計は8月19日の第25回熊本県災害対策本部会議資料を再掲しています。"
    },
    {
      date: "2026-08-21", meeting: 514, disasterDay: 25, attendees: 95,
      pdf: "sources/hinokuni-meetings/20260821火の国会議514回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "上天草市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 399, deaths: 38, evacuees: 2884, shelters: 69, outages: null, outageStatus: "おおむね解消", homes: 36784, waterOutages: 4050, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "証明", "ボランティア", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "断水4,050戸、応急住宅は15団地318戸へ",
      summary: "断水は4,050戸、避難者は2,884人となりました。建設型応急住宅は7市町15団地318戸へ拡大し、公費解体は特例として半壊も対象に含める方針が示されました。人的被害の総数399人は変わらず、死者数は調査中の見直しにより39人から38人へ訂正されています。",
      actions: ["公費解体は半壊も対象とし県庁内に支援チームを設置", "緊急小口資金の特例貸付を市町村社協で受付", "災害ごみ仮置場の閉鎖日とVC活動日の調整を継続"],
      note: "被害統計は8月21日の第26回熊本県災害対策本部会議資料。表紙の参加者数は会場1人・オンライン70人・合計95人で、内訳の和と合計が一致しないため合計欄を採用しています。"
    },
    {
      date: "2026-08-22", meeting: 515, disasterDay: 26, attendees: 68,
      pdf: "sources/hinokuni-meetings/20260822火の国会議515回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 399, deaths: 38, evacuees: 2884, shelters: 69, outages: null, outageStatus: "おおむね解消", homes: 36784, waterOutages: 4050, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["避難", "断水", "住まい", "証明", "ボランティア", "車中泊", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "八代市の避難所環境改善と罹災証明申請支援を共有",
      summary: "県の被害統計は8月21日時点を継続掲載しました。八代市では避難所へのマットレス・シーツ導入がほぼ完了し、高齢者などが罹災証明書を申請する際の行政書士会による無料支援も共有されました。災害ボランティア参加者は累計1万1千人を超えています。",
      actions: ["八代市災害VCの現地調査に建築士が同行", "行政書士会が罹災証明書のオンライン・代理申請を無料支援", "八代市の避難所へマットレスとシーツを搬入"],
      note: "被害統計は8月21日の第26回熊本県災害対策本部会議資料を再掲しています。"
    },
    {
      date: "2026-08-24", meeting: 516, disasterDay: 28, attendees: 71,
      pdf: "sources/hinokuni-meetings/20260824火の国会議516回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 399, deaths: 38, evacuees: 2884, shelters: 69, outages: null, outageStatus: "おおむね解消", homes: 36784, waterOutages: 4050, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["避難", "断水", "住まい", "証明", "ボランティア", "車中泊", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "住まいの相談窓口を開設、応急住宅は18団地368戸へ",
      summary: "県の被害統計は8月21日時点を継続掲載しました。建設型応急住宅は7市町18団地368戸となり、8月25日から住まいのサポートダイヤルが開設されます。車中泊支援は宇城・氷川・八代周辺で1日6〜7台程度と報告されました。",
      actions: ["8月25日に住まいのサポートダイヤルを開設", "御船町が9月から住家被害認定調査へ建築士派遣を依頼", "八代市災害VCの安全確認に建築士が継続協力"],
      note: "被害統計は8月21日の第26回熊本県災害対策本部会議資料を再掲しています。8月23日に火の国会議は開催されていません。"
    },
    {
      date: "2026-08-25", meeting: 517, disasterDay: 29, attendees: 80,
      pdf: "sources/hinokuni-meetings/20260825火の国会議517回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 402, deaths: 38, evacuees: 2635, shelters: 65, outages: null, outageStatus: "おおむね解消", homes: 39247, waterOutages: 2320, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "証明", "ボランティア", "車中泊", "食事", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "断水2,320戸、応急住宅は19団地409戸へ",
      summary: "断水は宇城・八代・氷川の3市町で2,320戸、避難者は2,635人となりました。建設型応急住宅は7市町19団地409戸へ拡大。罹災証明書の申請は60,362件、交付は22,641件です。",
      actions: ["8月25日に住まいのサポートダイヤルを開設", "嘉島町災害VCは8月31日閉所、最後の活動は8月28日を予定", "9月から八代・宇城・氷川方面の災害ボランティアバスを運行"],
      note: "被害統計は8月25日の第27回熊本県災害対策本部会議資料。避難所65か所・避難者2,635人は11市町の合計で、把握できている車中泊者を含みます。"
    },
    {
      date: "2026-08-26", meeting: 518, disasterDay: 30, attendees: 62,
      pdf: "sources/hinokuni-meetings/20260826火の国会議518回.pdf",
      areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "御船町", "嘉島町", "益城町", "甲佐町", "氷川町", "芦北町"],
      stats: { injured: 402, deaths: 38, evacuees: 2635, shelters: 65, outages: null, outageStatus: "おおむね解消", homes: 39247, waterOutages: 2320, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["避難", "断水", "住まい", "証明", "ボランティア", "食事", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "通院・入浴の移動支援と地域支え合い体制が課題",
      summary: "宇城市豊野では診療所の被災により、車がない人の通院支援が必要と報告されました。八代市の避難所では入浴サービスへの移動が課題です。21市町村を対象に地域支え合いセンター開設に向けた説明会も開かれました。",
      actions: ["宇城市豊野の仮診療所への移動支援を検討", "氷川町災害VCは8月29日からボランティア募集人員を増員", "8月29日に八代市鏡ヶ池公園で子どもの遊び場イベントを開催"],
      note: "被害統計は前日と同じ8月25日の第27回熊本県災害対策本部会議資料を再掲しています。"
    }
    ,
    {
      date: "2026-08-27", meeting: 519, disasterDay: 31, attendees: 81,
      pdf: "sources/hinokuni-meetings/20260827火の国会議519回.pdf",
      areas: ["熊本市", "八代市", "宇城市", "氷川町", "宇土市"],
      stats: { injured: 402, deaths: 38, evacuees: 2635, shelters: 65, outages: null, outageStatus: "水道本管の応急復旧中", homes: 39247, waterOutages: 2320, waterOutageAreas: ["宇城市", "八代市", "氷川町"] },
      topics: ["被害", "避難", "断水", "住まい", "ボランティア"], headline: "断水の応急復旧と生活再建支援の進展を共有",
      summary: "住家被害は39,247棟、避難者は2,635人。断水は2,320戸まで減り、水道本管の応急復旧と井戸水世帯への支援が課題として共有されました。",
      actions: ["断水地域への給水・生活支援を継続", "住家被害認定と罹災証明の申請支援を継続"], note: "数値は資料掲載の県集計。住家被害は推定値です。"
    },
    {
      date: "2026-08-28", meeting: 520, disasterDay: 32, attendees: 75,
      pdf: "sources/hinokuni-meetings/20260828火の国会議520回.pdf", areas: ["熊本市", "八代市", "宇城市", "氷川町", "宇土市"],
      stats: { injured: 402, deaths: 38, evacuees: 2416, shelters: 61, outages: null, outageStatus: "水道本管は応急復旧", homes: 53802, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "ボランティア"], headline: "水道本管の応急復旧が完了、見えにくい被災世帯を支援",
      summary: "水道本管の応急復旧が完了した一方、引き込み配管や井戸水世帯など統計に表れにくい課題への対応が続いています。",
      actions: ["井戸水世帯の状況確認と支援を継続", "避難所の集約と生活再建相談を進める"], note: "断水0戸は水道本管の応急復旧に関する資料記載です。"
    },
    {
      date: "2026-08-29", meeting: 521, disasterDay: 33, attendees: 49,
      pdf: "sources/hinokuni-meetings/20260829火の国会議521回.pdf", areas: ["熊本市", "八代市", "宇城市", "氷川町", "宇土市"],
      stats: { injured: 402, deaths: 38, evacuees: 2416, shelters: 61, outages: null, outageStatus: "水道本管は応急復旧", homes: 53802, waterOutages: 0, waterOutageAreas: [] },
      topics: ["避難", "住まい", "ボランティア", "要配慮者"], headline: "復旧後の生活課題と地域支え合いへの移行を確認",
      summary: "避難所や住まいの支援を続けながら、復旧後に残る個別の生活課題と地域支え合いの体制づくりが共有されました。",
      actions: ["避難所から地域生活へ移る世帯を支援", "災害VCの残ニーズと活動の引き継ぎを確認"], note: "被害統計は直近の県資料を再掲しています。"
    },
    {
      date: "2026-08-31", meeting: 522, disasterDay: 35, attendees: 69,
      pdf: "sources/hinokuni-meetings/20260831火の国会議522回.pdf", areas: ["熊本市", "八代市", "宇城市", "氷川町", "宇土市"],
      stats: { injured: 402, deaths: 38, evacuees: 2135, shelters: 59, outages: null, outageStatus: "水道本管は応急復旧", homes: 55717, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "ボランティア", "要配慮者"], headline: "復旧・復興本部会議への移行と、地域支援の引き継ぎ",
      summary: "県の体制が復旧・復興本部会議へ移行し、避難所の縮小、井戸水使用世帯への支援、災害VCの残るニーズへの対応が確認されました。",
      actions: ["井戸水対応チームによる被災世帯支援を進める", "地域支え合いセンターへの引き継ぎを準備"], note: "住家被害は推定値です。"
    },
    {
      date: "2026-09-01", meeting: 523, disasterDay: 36, attendees: 74,
      pdf: "sources/hinokuni-meetings/20260901火の国会議523回.pdf", areas: ["熊本市", "八代市", "宇城市", "氷川町", "宇土市"],
      stats: { injured: 402, deaths: 38, evacuees: 2135, shelters: 59, outages: null, outageStatus: "水道本管は応急復旧", homes: 55717, waterOutages: 0, waterOutageAreas: [] },
      topics: ["避難", "住まい", "証明", "ボランティア", "要配慮者"], headline: "生活再建の相談と、支援を地域へつなぐ体制を共有",
      summary: "被害統計は前回資料を基に、住まい・罹災証明・要配慮者支援など、復旧後の生活再建を地域へつなぐ動きが共有されました。",
      actions: ["住まいと罹災証明の相談窓口を案内", "支援団体と自治体の情報共有を継続"], note: "復旧・復興本部会議への移行後の情報です。"
    },
    {
      date: "2026-09-04", meeting: 524, disasterDay: 39, attendees: 78,
      pdf: "sources/hinokuni-meetings/20260904火の国会議524回.pdf", areas: ["熊本市", "八代市", "宇城市", "氷川町", "宇土市"],
      stats: { injured: 404, deaths: 38, evacuees: 1970, shelters: 38, outages: null, outageStatus: "水道本管は応急復旧", homes: 64903, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア"], headline: "避難所縮小後の生活再建と支援の引き継ぎ",
      summary: "避難所は38か所、避難者は1,970人まで減少。復旧・復興本部会議の情報を基に、住まい、罹災証明、地域支え合いへの移行が共有されました。",
      actions: ["避難所縮小後の個別世帯を把握", "地域支え合いセンターと生活再建相談をつなぐ"], note: "住家被害は推定値です。現在の状況は各自治体の公式発表を確認してください。"
    }
,
    {
      date: "2026-09-08", meeting: 525, disasterDay: 43, attendees: 48,
      pdf: "sources/hinokuni-meetings/20260908火の国会議525回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町"],
      stats: { injured: 404, deaths: 38, evacuees: 1970, shelters: 38, outages: null, outageStatus: "水道本管は応急復旧", homes: 64903, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "仮設住宅584戸へ、災害VCは長期支援への移行を準備",
      summary: "建設型応急住宅は7市町22団地584戸へ拡大しました。災害VCでは八代市約2,400件など多数の残ニーズがあり、現地調査と技術系支援、平日の担い手確保が課題です。",
      actions: ["地域支え合いセンターを順次設置", "9月中の土日に災害VC現地調査員を増員", "子どもの居場所づくり支援を公募"], note: "被害統計は9月4日の第2回復旧・復興本部会議資料。住家被害は推定値です。"
    },
    {
      date: "2026-09-11", meeting: 526, disasterDay: 46, attendees: 61,
      pdf: "sources/hinokuni-meetings/20260911火の国会議526回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町"],
      stats: { injured: 407, deaths: 38, evacuees: 1771, shelters: 37, outages: null, outageStatus: "水道本管は応急復旧", homes: 68851, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "車中泊", "子ども", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "罹災証明交付4万7千件、仮設住宅で生活支援が始まる",
      summary: "罹災証明書の交付は47,079件、避難者は1,771人となりました。応急仮設住宅は594戸へ増え、入居開始後の移動販売や地域支え合いへの接続が具体化しています。",
      actions: ["9月15日から仮設団地で移動店舗販売", "八代市の被災井戸約3,400件を順次調査", "解体・修理・賃貸の判断を専門相談へつなぐ"], note: "被害統計は9月11日の第3回復旧・復興本部会議資料。住家被害は県公式資料の合計68,851棟を採用（火の国会議資料は68,858棟と記載）。住家被害は推定値。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-09-15", meeting: 527, disasterDay: 50, attendees: 76,
      pdf: "sources/hinokuni-meetings/20260915火の国会議527回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町"],
      stats: { injured: 407, deaths: 38, evacuees: 1771, shelters: 37, outages: null, outageStatus: "水道本管は応急復旧", homes: 68851, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "仮設住宅614戸へ拡大、避難所では住まい意向調査が進む",
      summary: "建設型応急住宅は614戸へ増え、氷川町では鹿島仮設18戸も入居を開始しました。八代市の避難所では市による住まい意向調査が始まり、公費解体の部分解体や残置物の扱いなど個別判断の支援が焦点となっています。",
      actions: ["八代市等の避難所で住まい意向調査", "熊本市災害VCが9月22日から週末型へ移行", "公費解体の部分解体・残置物配慮の通達を共有"], note: "被害統計は9月11日の第3回復旧・復興本部会議資料。住家被害は県公式資料の合計68,851棟を採用（火の国会議資料は68,858棟と記載）。住家被害は推定値。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-09-18", meeting: 528, disasterDay: 53, attendees: 63,
      pdf: "sources/hinokuni-meetings/20260918火の国会議528回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市"],
      stats: { injured: 408, deaths: 38, evacuees: 1626, shelters: 36, outages: null, outageStatus: "水道本管は応急復旧", homes: 70086, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "車中泊", "物資", "要配慮者", "子ども", "家屋保全"],
      headline: "仮設住宅700戸へ拡大、災害VCは美里・御船が閉所し7市町へ",
      summary: "建設型応急住宅は25団地700戸へ拡大し、熊本市で9月19日から入居開始となります。災害VCは美里町・御船町が閉所して7市町体制となり、避難者の住まい意向調査や地域支え合いセンターへの移行が進んでいます。",
      actions: ["熊本市で仮設住宅50戸が入居開始", "美里町・御船町の災害VC閉所に伴い地域支援へ移行", "氷川町で自宅敷地内への建設型仮設設置に着手"], note: "被害統計は9月18日の第4回復旧・復興本部会議資料。住家被害は推定値。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-09-22", meeting: 529, disasterDay: 57, attendees: 43,
      pdf: "sources/hinokuni-meetings/20260922火の国会議529回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市"],
      stats: { injured: 408, deaths: 38, evacuees: 1626, shelters: 36, outages: null, outageStatus: "水道本管は応急復旧", homes: 70086, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "子ども", "ペット", "家屋保全"],
      headline: "緊急修理制度を10月27日まで延長、宇城市当尾仮設が入居開始へ",
      summary: "被災住宅の緊急修理制度の受付期間が10月27日まで延長（熊本市除く）されました。宇城市当尾仮設団地が9月23日に入居を開始し、屋根ブルーシートの劣化対策や部分解体ルールの周知、子どもの放課後支援などが共有されました。",
      actions: ["緊急修理制度の受付期間を10月27日まで延長", "宇城市当尾仮設団地が入居開始", "屋根ブルーシートの土のう劣化対策を共有"], note: "被害統計は9月18日の第4回復旧・復興本部会議資料。住家被害は推定値。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-09-25", meeting: 530, disasterDay: 60, attendees: 21,
      pdf: "sources/hinokuni-meetings/20260925火の国会議530回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市"],
      stats: { injured: 408, deaths: 38, evacuees: 1514, shelters: 32, outages: null, outageStatus: "水道本管は応急復旧", homes: 71518, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "食支援", "車中泊", "子ども", "要配慮者", "家屋保全"],
      headline: "宇城市炊き出し10月延長決定、災害VCボランティア累計3.2万人へ",
      summary: "宇城市での炊き出し支援が食支援必要世帯の調査完了まで10月第2週まで延長決定。災害VCのボランティア累計は32,183人に達し、熊本市VCは土日型へ移行。公費解体の部分解体や残置物配慮の通達周知が進められています。",
      actions: ["宇城市で炊き出し支援を10月第2週まで延長", "災害VCボランティア累計32,000人突破", "公費解体の部分解体・残置物配慮ルールを周知"], note: "被害統計は県公式9月25日14時資料を採用（火の国会議資料は9月18日第4回復旧・復興本部会議資料を再掲）。住家被害は推定値。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-09-29", meeting: 531, disasterDay: 64, attendees: 53,
      pdf: "sources/hinokuni-meetings/20260929火の国会議531回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市"],
      stats: { injured: 408, deaths: 38, evacuees: 1514, shelters: 32, outages: null, outageStatus: "水道本管は応急復旧", homes: 71518, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "子ども", "物資", "家屋保全"],
      headline: "住家被害71,518棟へ、避難者1,514人・甲佐町VCが9月末閉所へ",
      summary: "県復旧・復興本部会議で住家被害が71,518棟（推定）、避難者は1,514人に減少（甲佐・芦北の避難所閉鎖）。甲佐町災害VCが9月30日で閉所し、建設型応急住宅は772戸へ拡大。宇城市で被災住宅相談会が開始されました。",
      actions: ["避難者が1,514人へ減少（甲佐町・芦北町の避難所が閉鎖）", "建設型仮設住宅が772戸へ拡大（八代市302戸など）", "甲佐町災害VCが9月30日で閉所決定"], note: "被害統計は9月28日の第4回復旧・復興本部会議更新資料。住家被害は推定値。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-10-02", meeting: 532, disasterDay: 67, attendees: 37,
      pdf: "sources/hinokuni-meetings/20261002火の国会議532回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市"],
      stats: { injured: 408, deaths: 38, evacuees: 1514, shelters: 32, outages: null, outageStatus: "水道本管は応急復旧", homes: 71518, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "子ども", "要配慮者", "外国人", "家屋保全"],
      headline: "熊本市災害VCが10/18閉所予定、公費解体での残置物扱い方針共有",
      summary: "熊本市災害VCが10月18日で閉所（通常VC移行）予定と発表。ボランティア累計は34,385人に達しました。公費解体での残置物取り出し方針や、八代市での外国人労働者相談会（10/18）など、生活再建と個別支援の動きが進んでいます。",
      actions: ["熊本市災害VCが10月18日閉所予定と発表", "災害ボランティア累計34,000人突破", "公費解体における残置物の取り出し合意ルールを共有"], note: "被害統計は9月28日の第4回復旧・復興本部会議更新資料。住家被害は推定値。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-10-06", meeting: 533, disasterDay: 71, attendees: 49,
      pdf: "sources/hinokuni-meetings/20261006火の国会議533回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市"],
      stats: { injured: 408, deaths: 38, evacuees: 1303, shelters: 25, outages: null, outageStatus: "水道本管は応急復旧", homes: 75298, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "子ども", "要配慮者", "家屋保全", "助成金"],
      headline: "避難者1,303人に減少・八代トヨオカアリーナへ集約、支え合いセンター準備へ",
      summary: "避難所が25か所・避難者1,303人（火の国会議報告では熊本市除く1,283人・24か所）へ減少。八代市トヨオカ地建アリーナへの避難所集約（10/15〜18引っ越し）受入れ準備が進み、寒冷化・インフル予防対策を開始。13市町で地域支え合いセンター設置準備が進められ、公費解体の部分解体判断基準（増築部残置・母屋解体）が共有されました。",
      actions: ["避難者が1,303人へ減少（トヨオカアリーナへの集約準備）", "13市町で地域支え合いセンター設置準備・県社協が支援", "公費解体の部分解体判断基準（増築部残置・母屋解体）を共有"], note: "被害統計は県公式10月6日14時資料（第6回復旧・復興本部会議）を採用（火の国会議資料では避難者1,283人・24か所（熊本市除く）と報告）。住家被害は75,298棟。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-10-09", meeting: 534, disasterDay: 74, attendees: 35,
      pdf: "sources/hinokuni-meetings/20261009火の国会議534回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市", "天草市"],
      stats: { injured: 412, deaths: 38, evacuees: 1303, shelters: 25, outages: null, outageStatus: "水道本管は応急復旧", homes: 75298, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "地域支え合い", "要配慮者", "家屋保全", "助成金"],
      headline: "益城町災害VCが閉所、地域支え合いセンターの初回情報共有会議を開催",
      summary: "益城町災害VCが10月9日に閉所し、八代市・宇土市・宇城市・氷川町は毎日型で継続。残ニーズは計2,203件、ボランティア累計36,667人です。13市町の地域支え合いセンターが情報共有を始め、宇土市は10月17日開所予定。屋根シートの再修理や歴史的建造物の再建判断など、技術系支援の課題も共有されました。",
      actions: ["益城町災害VCを閉所し通常支援へ移行", "13市町の地域支え合いセンターが初回情報共有", "歴史的建造物は解体前に専門家へ相談するよう周知"], note: "被害統計は10月8日の第5回復旧・復興本部会議資料として火の国会議に掲載された値です。住家被害は75,298棟。断水0戸は水道本管の応急復旧に関する扱いで、井戸等の個別課題は継続しています。"
    },
    {
      date: "2026-10-13", meeting: 535, disasterDay: 78, attendees: 39,
      pdf: "sources/hinokuni-meetings/20261013火の国会議535回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市", "天草市"],
      stats: { injured: 412, deaths: 38, evacuees: 1303, shelters: 25, outages: null, outageStatus: "水道本管は応急復旧", homes: 75298, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "地域支え合い", "子ども", "物資", "要配慮者", "家屋保全"],
      headline: "宇土市の仮置き場再開に運搬支援、宇城市は災害VC依頼受付を10月末終了へ",
      summary: "宇土市の災害ごみ仮置き場が10月14日から1週間再開し、災害VCが運搬ニーズに対応。宇城市は10月31日でボランティア依頼受付を終了予定、氷川町は10月17日から活動再開です。ボランティア累計は38,601人。学校備品の廃棄手続き、障害のある被災者へのSOSチラシ、食料支援の接続方法も共有されました。",
      actions: ["宇土市の仮置き場再開に合わせ運搬ニーズへ対応", "宇城市のボランティア依頼受付を10月31日で終了予定", "氷川町で障害のある被災者向けSOSチラシを配布"], note: "被害統計は10月8日の第5回復旧・復興本部会議資料として火の国会議に掲載された値です。住家被害は75,298棟。参加者数は原資料の合計39人を採用していますが、現地12人とオンライン28人の算術合計とは一致しません。"
    },
    {
      date: "2026-10-16", meeting: 536, disasterDay: 81, attendees: 30,
      pdf: "sources/hinokuni-meetings/20261016火の国会議536回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市", "天草市"],
      stats: { injured: 412, deaths: 38, evacuees: 1303, shelters: 25, outages: null, outageStatus: "水道本管は応急復旧", homes: 75298, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "ボランティア", "地域支え合い", "避難所集約", "車中泊", "物資", "要配慮者", "家屋保全"],
      headline: "八代トヨオカアリーナへ避難所集約、災害VCは週末型への移行を検討",
      summary: "八代市トヨオカアリーナへ3避難所が集約（帰宅4割・避難所移動6割）。10月15日に八代市地域支え合いセンターが開所しました。災害VCは5市町で稼働（累計39,783人）、残ニーズ減少に伴い宇土市や氷川町で週末型運営への移行を検討。宇土市の高齢者把握事業は6,500世帯の一巡目訪問を完了。被災家屋のカビ対策や修復説明会の日程も案内されました。",
      actions: ["八代トヨオカアリーナへの避難所集約を支援", "八代市地域支え合いセンターが開所", "被災家屋修復説明会（宇城・八代・氷川）の日程を共有"], note: "被害統計は10月8日の第5回復旧・復興本部会議資料として火の国会議に掲載された値です。住家被害は75,298棟。参加者数は原資料の合計30人を採用していますが、現地10人とオンライン23人の算術合計（33人）とは一致しません。"
    },
    {
      date: "2026-10-20", meeting: 537, disasterDay: 85, attendees: 43,
      pdf: "sources/hinokuni-meetings/20261020火の国会議537回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市", "天草市"],
      stats: { injured: 412, deaths: 38, evacuees: 1082, shelters: 20, outages: null, outageStatus: "水道本管は応急復旧", homes: 75298, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "ボランティア", "地域支え合い", "外国人相談", "物資", "要配慮者", "家屋保全", "契約トラブル"],
      headline: "熊本市災害VCが閉所し4市町へ、応急修理の契約・見積トラブルへの注意を共有",
      summary: "熊本市災害VCが10月18日に閉所し八代・宇城・宇土・氷川の4市町が継続。ボランティア累計41,286人、進捗率91%。宇城市など技術系残ニーズへの広域連携が急務です。八代市での外国人被災者相談会には155名が来場。応急修理制度窓口からは、高額見積や施工前申請を行わず自費支払い済みとなり制度対象外となるトラブル事例が共有され、契約前の相談が呼びかけられました。",
      actions: ["熊本市災害VC閉所に伴い4市町の残ニーズへ集中", "外国人被災者相談会のニーズを支え合いセンターへ接続", "応急修理制度の事前申請と高額見積トラブルへの注意喚起"], note: "避難所数・避難者数は火の国会議資料記載の10月20日更新値（県19か所・1,078人、熊本市1か所・4人、計20か所・1,082人）を反映しています。住家被害は75,298棟。"
    },
    {
      date: "2026-10-23", meeting: 538, disasterDay: 88, attendees: 35,
      pdf: "sources/hinokuni-meetings/20261023火の国会議538回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市", "天草市"],
      stats: { injured: 412, deaths: 38, evacuees: 1303, shelters: 25, outages: null, outageStatus: "水道本管は応急復旧", homes: 75298, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "証明", "ボランティア", "地域支え合い", "車中泊", "食事", "物資", "要配慮者", "外国人", "ペット", "家屋保全"],
      headline: "4市町の災害VCから地域支え合いへ、被災家屋の修復相談会も開催",
      summary: "八代・宇城・宇土・氷川の4市町で災害VCが稼働し、11月の地域支え合いセンター本格稼働へ移行準備が進みます。車中・軒先避難者の調査では、避難後も住まい確保や自宅改修、経済負担への継続支援が必要と判明。宇城・八代・氷川では解体前に建物修復の可能性と資金を相談できる無料勉強会が開催されます。",
      actions: ["宇土市災害VCは10月27日まで毎日型、その後は日曜・月曜に運営予定", "車中・軒先避難者を継続的なケース支援へつなぐ", "宇城・八代・氷川の4会場で被災家屋修復の無料勉強会・相談会を開催"], note: "被害統計は10月8日の第5回復旧・復興本部会議資料として火の国会議に掲載された値です。高速道路無料措置の2027年1月末までの延長は手続き中と記載されており、決定済みではありません。"
    },
    {
      date: "2026-10-27", meeting: 539, disasterDay: 92, attendees: 37,
      pdf: "sources/hinokuni-meetings/20261027火の国会議539回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市", "天草市"],
      stats: { injured: 420, deaths: 38, evacuees: 1075, shelters: 21, outages: null, outageStatus: "水道本管は応急復旧", homes: 81777, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "仮設住宅", "ボランティア", "高速道路無料", "地域支え合い", "要配慮者", "外国人", "ペット", "家屋保全", "助成金"],
      headline: "八代市災害VCが11月に週末開所へ移行、高速道路無料措置は来年1月末まで延長手続き中",
      summary: "八代市災害VCは11月1日まで毎日稼働し、11月13日から金土日祝のみの開所へ移行予定。高速道路無料措置は2027年1月末までの3か月延長手続きが進められています。建設型応急住宅は34団地1,043戸へ進捗し八代・氷川で2階建て仮設も建設中。要配慮者・障害者の在宅支援と地域支え合いセンターの連携、赤い羽根第3次助成の公募が共有されました。",
      actions: ["八代市災害VCは11月13日から金土日祝のみの週末型開所へ移行予定", "ボランティア車両の高速道路無料措置は2027年1月末まで3か月延長手続き中", "きょうされんが被災地障害者センターを児童家庭支援センターとら太へ移転"], note: "被害統計は10月27日の第7回復旧・復興本部会議資料として火の国会議に掲載された値です。避難者数は県所管20か所1,073人＋熊本市1か所2人（計1,075人）、ホテル等避難は316人。住家被害は81,777棟。"
    },
    {
      date: "2026-11-10", meeting: 541, disasterDay: 106, attendees: 27,
      pdf: "sources/hinokuni-meetings/20261110火の国会議541回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "益城町", "嘉島町", "御船町", "芦北町", "合志市", "上天草市", "天草市"],
      stats: { injured: 427, deaths: 36, evacuees: 903, shelters: 20, outages: null, outageStatus: "水道本管は応急復旧", homes: 86673, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "仮設住宅", "ボランティア", "地域支え合い", "在宅避難", "寒さ対策", "物資", "要配慮者", "家屋保全", "緊急修理延長"],
      headline: "災害VCは4市町で活動継続・宇城は11/25閉所目標、地域支え合い12市町設置と寒さ対策へ移行",
      summary: "災害VCは八代・宇城・宇土・氷川の4市町で稼働を継続。宇城市災害VCは11月25日を閉所目標として随時型へ移行予定、八代市は11月13日から金・土稼働へ移行し残ニーズ392件（うち技術系129件）に対応します。救助法適用の12市町で地域支え合いセンターが設置され、在宅避難者の倉庫・テント生活や冬家電等の寒さ対策が新たな課題として共有されました。緊急修理制度の完了期限延長や住宅再建相談会も案内されています。",
      actions: ["宇城市災害VCは11月25日閉所目標（以降は随時型へ移行）", "12市町で地域支え合いセンター設置、在宅被災者への寒さ対策・冬家電支援を検討", "緊急修理制度の延長（自治体ごとに期限設定）と住宅再建無料相談会の開催"], note: "被害統計は11月10日時点（人的被害427人・死者36名うち関連死2名、住家被害は11月4日時点86,673棟）。避難所は県所管20か所・903人（熊本市は閉鎖）。県域ホテル等避難は224人（11/5時点）。"
    },
    {
      date: "2026-11-17", meeting: 542, disasterDay: 113, attendees: 33,
      pdf: "sources/hinokuni-meetings/20261117火の国会議542回.pdf", areas: ["熊本市", "八代市", "宇土市", "宇城市", "美里町", "甲佐町", "氷川町", "御船町", "嘉島町", "益城町", "芦北町"],
      stats: { injured: 428, deaths: 43, evacuees: 835, shelters: 18, outages: null, outageStatus: "水道本管は応急復旧（一部地域で生活用水タンク・井戸利用対応）", homes: 87342, waterOutages: 0, waterOutageAreas: [] },
      topics: ["被害", "避難", "住まい", "仮設住宅", "集会所備品", "ボランティア", "地域支え合い", "在宅避難", "水問題", "公費解体荷物", "要配慮者", "相談会", "助成金"],
      headline: "災害VCは八代が12/19年内終了・宇土は残ゼロ随時対応へ、仮設集会所への備品搬入と個別ケース支援が加速",
      summary: "火の国会議第542回を開催。災害VCは八代市が12月19日で年内活動終了・拠点移転を予定し、宇土市は残ニーズ0件となり随時対応へ移行しました。宇城市は11月25日閉所目標、氷川町は12月以降の体制を検討中です。地域支え合いセンターでは生活支援相談員の全体研修を終え個別訪問が本格化する一方、PBVによる仮設住宅集会所への家電・生活備品搬入が進んでいます。八代市松高地区の生活用水や、宇城市豊野での仮置き場閉鎖に伴う片付け停滞・公費解体時の家財保管場所不足など現場の具体的課題が共有されました。",
      actions: ["八代市災害VCは12月19日で年内活動終了、宇土市は残0件で随時対応へ移行", "PBVが各市町の仮設住宅集会所へ生活備品（家電・食器等）を順次搬入", "地域支え合いセンターの個別訪問活動とケース会議コーディネートを推進"], note: "被害統計は11月17日時点（人的被害428人・死者43名うち関連死6名、住家被害は全壊2,866棟・一部損壊含め87,342棟）。避難所は県所管18か所835人（八代市503人、宇土市34人、宇城市174人、御船町8人、氷川町116人。熊本市・美里町は閉鎖）。"
    },
    {
      "date": "2026-11-24",
      "meeting": 543,
      "disasterDay": 120,
      "attendees": 39,
      "pdf": "sources/hinokuni-meetings/20261124火の国会議543回.pdf",
      "areas": [
        "八代市",
        "宇土市",
        "宇城市",
        "氷川町"
      ],
      "stats": {
        "injured": 428,
        "deaths": 43,
        "evacuees": 786,
        "shelters": 17,
        "homes": null,
        "outages": null,
        "outageStatus": "会議で全県集計の更新なし",
        "waterOutages": null,
        "waterOutageAreas": []
      },
      "topics": [
        "避難",
        "仮設住宅",
        "ボランティア",
        "地域支え合い"
      ],
      "headline": "宇城市は災害VCの毎日型活動を終了へ、八代市で在宅世帯への水・食事支援を協議",
      "summary": "宇城市は11月25日で毎日型の活動を終え、26～30日は休止する予定。再開後の活動曜日は調整中。八代市は残る依頼294件のうち技術系62件と報告。八代市では、鏡地区から市街地まで手続きに出向く負担が報告された。在宅で過ごす世帯への水の支援や、夕食を受け取りに来る人への対応を市と検討。",
      "actions": [
        "宇城市では、地元で家屋保全を担う団体への引き継ぎが進む一方、仮置き場閉鎖後の受け入れ先を調整している。",
        "整備を終えた仮設住宅の集会所は16か所。備品の搬入と鍵の管理について調整。"
      ],
      "note": "11月24日の避難所は17か所、786人。人的被害は11月11日時点で428人（うち死者43人）。住家被害の総数と内訳の合計が一致しないため、総数の集計は保留。"
    },
    {
      "date": "2026-12-01",
      "meeting": 544,
      "disasterDay": 127,
      "attendees": 35,
      "pdf": "sources/hinokuni-meetings/20261201火の国会議544回.pdf",
      "areas": [
        "八代市",
        "宇土市",
        "宇城市",
        "氷川町"
      ],
      "stats": {
        "injured": 433,
        "deaths": 43,
        "evacuees": 769,
        "shelters": 17,
        "homes": 96842,
        "outages": null,
        "outageStatus": "会議で全県集計の更新なし",
        "waterOutages": null,
        "waterOutageAreas": []
      },
      "topics": [
        "避難",
        "仮設住宅",
        "ボランティア",
        "地域支え合い"
      ],
      "headline": "12市町で訪問支援が始まる、避難所退所後の住まいと見守りを協議",
      "summary": "宇土市は活動を休止中。宇城市は週末型への移行を予定し、活動曜日は未決定。八代市では残る依頼229件のうち62件が技術系。八代市では退所後の住まいが決まらない方への相談が増え、住まいと見守りを併せて支える必要性を共有。閉鎖した避難所でも茶話会を続け、地域の声を聞いている。",
      "actions": [
        "八代市では11月29日に鏡体育館で社協主催の物資配布会を開催。技術支援に使う物資の保管と活用を市社協と協議。",
        "12市町の地域支え合いセンターが順次訪問を開始。訪問対象の住家被害区分や要配慮世帯の範囲は市町ごとに異なる。"
      ],
      "note": "12月1日の避難所は17か所。県報告の総数は769人で、市町別内訳の合計と差がある。人的被害は11月25日時点で433人（うち死者43人）、住家被害は11月30日時点で96,842棟。"
    },
    {
      "date": "2026-12-08",
      "meeting": 545,
      "disasterDay": 134,
      "attendees": 26,
      "pdf": "sources/hinokuni-meetings/20261208火の国会議545回.pdf",
      "areas": [
        "八代市",
        "宇土市",
        "宇城市",
        "御船町",
        "氷川町"
      ],
      "stats": {
        "injured": 435,
        "deaths": 43,
        "evacuees": 685,
        "shelters": 17,
        "homes": 96842,
        "outages": null,
        "outageStatus": "会議で全県集計の更新なし",
        "waterOutages": null,
        "waterOutageAreas": []
      },
      "topics": [
        "避難",
        "ボランティア",
        "地域支え合い",
        "在宅避難"
      ],
      "headline": "訪問で会えない世帯にどう連絡するか、12市町で初回訪問を進める",
      "summary": "地域支え合いセンターでは相談員の確保と研修を並行している。訪問しても会えない世帯にメモを残すなど、支援につながる接点を探っている。",
      "actions": [
        "宇城市では井戸の被害で飲料水が必要な世帯に、団体がフードバンクなどを活用して水を届けている。",
        "大雨や風でブルーシートが外れたとの相談や、片付け後のごみの搬入先が課題となった。"
      ],
      "note": "避難所は12月8日、人的被害は12月2日、住家被害は11月30日時点。人的被害総数は議事録記載値で、死者・負傷者の内訳合計と一致しない。"
    },
    {
      "date": "2026-12-15",
      "meeting": 546,
      "disasterDay": 141,
      "attendees": 33,
      "pdf": "sources/hinokuni-meetings/20261215火の国会議546回.pdf",
      "areas": [
        "八代市",
        "宇土市",
        "宇城市",
        "御船町",
        "氷川町"
      ],
      "stats": {
        "injured": 437,
        "deaths": 46,
        "evacuees": 638,
        "shelters": 16,
        "homes": 100148,
        "outages": null,
        "outageStatus": "会議で全県集計の更新なし",
        "waterOutages": null,
        "waterOutageAreas": []
      },
      "topics": [
        "避難",
        "ボランティア",
        "地域支え合い",
        "在宅避難"
      ],
      "headline": "避難所は16か所・638人。在宅で冬を迎える世帯へ寝具を届け、訪問支援へつなぐ",
      "summary": "12月8日の会議から避難所は1か所、避難者は47人減った。一方、車中泊を続ける人や、住宅の被害が半壊未満でも生業を失った世帯がある。災害支援と生活困窮支援を組み合わせる必要性が報告された。",
      "actions": [
        "宇城市豊野では訪問で把握した困りごとを課題別に整理し、地域支え合いセンターへ引き継いでいる。",
        "氷川町では全戸調査を進め、避難所から入浴施設へ移動する巡回バスを調整中。",
        "八代市では新聞折込後に依頼が増えた。年内の活動終了と住民からの依頼受付の締切は別に調整している。"
      ],
      "note": "第546回議事録2〜10ページ。避難所は12月15日、人的被害は12月11日、住家被害は12月7日時点。避難所の人数にホテル避難者は含めていない。"
    }
  ]
};
