// ガイドページ横断の最新性・整合性・旧表現ガード検証テスト
// まとめ表・ハンドブック・個別ガイドの間で更新漏れや過去表現の残存を防ぐ。
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const stripTags = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

console.log("ガイドページ横断最新性・整合性テスト開始");

// 1. 主要支援制度まとめ (priority-support-summary.html / sources/priority-support-matrix.json)
const priorityMatrix = read("sources/priority-support-matrix.json");
const priorityHtml = read("priority-support-summary.html");
assert.ok(!priorityHtml.includes("すまい再建支援室"));
const utoContact = priorityHtml.split('<h3>宇土市</h3>').at(-1).split("</article>")[0];
for (const text of [
  "復興支援室（市役所1階・市民交流スペース）", "平日9:00〜12:00／13:00〜16:00",
  '住まい相談：<a href="tel:0964276647">0964-27-6647</a>',
  '公費解体：<a href="tel:0964276697">0964-27-6697</a>',
  "令和8年12月29日〜令和9年1月3日閉庁", "1018/16522.html", "広報うと12月号"
]) assert.ok(utoContact.includes(text), "比較ページの宇土市窓口に必要な情報がありません " + text);
assert.doesNotMatch(utoContact, /土日祝も対応|16:30/);
for (const [label, content] of [
  ["sources/priority-support-matrix.json", priorityMatrix],
  ["priority-support-summary.html", priorityHtml]
]) {
  assert.ok(!content.includes("CSネットワーク等"), `${label} に閉鎖済みの「CSネットワーク等」が残っています`);
  assert.ok(!content.includes("入場券制"), `${label} に廃止済みの「入場券制」が残っています`);
  assert.ok(!content.includes("宇土市・宇城市は9月末まで"), `${label} に古い受入期間表記が残っています`);
  assert.ok(content.includes("KIREKAのみ"), `${label} に宇土市KIREKA一本化の最新運用がありません`);
  assert.ok(!content.includes("稲川グラウンドのみ11/25まで") && !content.includes("宇城市（稲川グラウンド）は11月25日まで"));
  assert.ok(content.includes("宇城市：一般受入は11/25終了。対象世帯の特別開場は12/21・22・23・25、搬入許可証の申請は12/24まで。"));
  assert.ok(content.includes("一般受入は11月25日で終了。対象世帯の特別開場は12月25日まで（21・22・23・25日）、搬入許可証の申請は12月24日まで。品目ごとに搬入先が異なります。"));
  assert.ok(content.includes("uki-support.html#cleanup"));
}

// 2. 公費解体・自費解体 (sources/demolition-data.json / demolition.html / 個別ガイド)
const demolitionJson = JSON.parse(read("sources/demolition-data.json"));
const demolitionHtml = read("demolition.html");
const nishihara = demolitionJson.municipalities.find((m) => m.id === "nishihara");
const mashiki = demolitionJson.municipalities.find((m) => m.id === "mashiki");
const utoDem = demolitionJson.municipalities.find((m) => m.id === "uto");
const ukiDem = demolitionJson.municipalities.find((m) => m.id === "uki");
assert.ok(nishihara && nishihara.procedures.refund.deadline === "2027-02-26", "西原村の自費解体期限がR9.2.26に更新されていません");
assert.ok(!demolitionHtml.includes("R9.1.29") && !demolitionHtml.includes("2027年1月29日"), "demolition.html に西原村の旧期限が残っています");
assert.ok(mashiki && mashiki.procedures.public.deadline === "2026-12-28", "益城町の公費解体期限がR8.12.28に更新されていません");
assert.ok(!demolitionHtml.includes("原則申請期限は2026年10月30日"), "demolition.html に益城町の旧期限表記が残っています");
assert.ok(utoDem && utoDem.procedures.contract.deadline === "2026-11-27", "宇土市の自費解体契約期限（11/27）が比較表にありません");
assert.ok(ukiDem && ukiDem.procedures.public.deadline === "2027-03-31", "宇城市の公費解体期限（R9.3.31）が比較表にありません");

// 個別解体ガイドとの一致検証
const utoDemHtml = stripTags(read("uto-demolition.html"));
assert.ok(utoDemHtml.includes("11月27日"), "uto-demolition.html に自費解体契約期限（11月27日）がありません");
assert.ok(utoDemHtml.includes("平日のみ受付"), "uto-demolition.html に平日のみ受付記載がありません");
// 八代市：2026年12月25日に申請期限を延長（公費 R9.6.30・自費 R9.9.30・自費の契約 R9.8.31）。市の公費解体ページ・チラシ第2版
const yatsuDem = demolitionJson.municipalities.find((m) => m.id === "yatsushiro");
assert.equal(yatsuDem?.procedures.public.deadline, "2027-06-30", "八代市の公費解体期限（R9.6.30）が比較表にありません");
assert.equal(yatsuDem?.procedures.refund.deadline, "2027-09-30", "八代市の自費解体期限（R9.9.30）が比較表にありません");
assert.equal(yatsuDem?.procedures.contract.deadline, "2027-08-31", "八代市の自費解体の契約期限（R9.8.31）が比較表にありません");
const yatsuDemHtml = stripTags(read("yatsushiro-demolition.html"));
for (const text of ["令和9年6月30日", "令和9年9月30日", "令和9年8月31日", "港町299番地", "様式第4号", "様式第9号"]) {
  assert.ok(yatsuDemHtml.includes(text), `yatsushiro-demolition.html に「${text}」がありません`);
}
for (const stale of ["R9/3/31まで", "R9.3.31", "令和9年2月28日", "新港町1丁目1番地", "9:00〜16:30"]) {
  assert.ok(!yatsuDemHtml.includes(stale), `yatsushiro-demolition.html に延長前・旧情報「${stale}」が残っています`);
}
const yatsuSupportHtml = stripTags(read("yatsushiro-support.html"));
assert.ok(!yatsuSupportHtml.includes("令和9年2月28日（予定）") && !yatsuSupportHtml.includes("申請期限: 令和9年3月31日。"), "yatsushiro-support.html に解体の旧期限が残っています");
assert.ok(yatsuSupportHtml.includes("2026年12月25日に延長"), "yatsushiro-support.html に解体期限の延長がありません");
const ukiDemHtml = stripTags(read("uki-demolition.html"));
assert.ok(ukiDemHtml.includes("85番地"), "uki-demolition.html に宇城市役所番地85がありません");
assert.ok(ukiDemHtml.includes("様式第10号") || ukiDemHtml.includes("様式10号"), "uki-demolition.html に様式第10号の記載がありません");

// 3. 宇土市 住宅・修理・災害ごみ・ハンドブック・利子補給
const utoHousingHtml = read("uto-housing.html");
assert.ok(!utoHousingHtml.includes("10月31日（土）は開庁"), "uto-housing.html に過去の10月開庁表記が残っています");
assert.ok(!utoHousingHtml.includes("10月27日（火）で終了予定"), "uto-housing.html に過去の10月終了予定表記が残っています");
assert.ok(!utoHousingHtml.includes("11/7・14・21・28"), "uto-housing.html に11月の臨時開庁日程が残っています");
assert.ok(utoHousingHtml.includes("平日 9:00〜12:00／13:00〜16:00") && utoHousingHtml.includes("土日・祝日はお休み"), "復興支援室の平日受付時間が必要です");
assert.ok(utoHousingHtml.includes("令和10年") && utoHousingHtml.includes("1月27日"), "uto-housing.html に応急修理完了期限延長（令和10年1月27日）がありません");

const utoRepairHtml = stripTags(read("uto-repair.html"));
assert.ok(utoRepairHtml.includes("令和10年") && utoRepairHtml.includes("1月27日"), "uto-repair.html に応急修理完了期限延長（令和10年1月27日）がありません");

const utoWasteHtml = stripTags(read("uto-waste.html"));
assert.ok(utoWasteHtml.includes("10月20日") && utoWasteHtml.includes("KIREKAのみ"), "uto-waste.html に10/20閉鎖・KIREKA一本化の最新運用がありません");
assert.ok(utoWasteHtml.includes("搬入許可証"), "uto-waste.html に搬入許可証の記載がありません");

const utoHandbookHtml = stripTags(read("uto-handbook.html"));
assert.ok(!utoHandbookHtml.includes("土曜日のみ開庁"), "宇土市の11月の臨時開庁案内が残っています");
assert.ok(utoHandbookHtml.includes("平日9:00〜12:00／13:00〜16:00") && utoHandbookHtml.includes("市役所は12月29日〜1月3日閉庁"), "復興支援室の受付時間・年末年始の閉庁日が必要です");
assert.ok(utoHandbookHtml.includes("11月27日まで"), "uto-handbook.html に自費解体契約期限（11月27日）注記がありません");
assert.ok(utoHandbookHtml.includes("環境再生センターKIREKA") && utoHandbookHtml.includes("10月20日で閉鎖"), "uto-handbook.html に災害ごみ仮置場閉鎖・KIREKA一本化の注記がありません");
assert.ok(utoHandbookHtml.includes("修理完了・完了報告書等の提出 令和8年11月27日"), "uto-handbook.html に住家の緊急修理の延長期限（11月27日）がありません");
// 原本の掲載先が「令和8年熊本地震」の総合記事からハンドブック専用記事へ移った（PDFのURLも差し替え）
assert.ok(utoHandbookHtml.includes("令和8年9月24日現在"), "uto-handbook.html に原本の基準日（令和8年9月24日現在）がありません");
assert.ok(read("uto-handbook.html").includes("https://www.city.uto.lg.jp/article/view/1307/17021.html"),
  "uto-handbook.html が現行の公式掲載ページ（1307/17021）を指していません");
assert.ok(!read("uto-handbook.html").includes("article/view/1309/16342.html"),
  "uto-handbook.html に記載が消えた旧掲載ページ（1309/16342）が残っています");
assert.ok(utoHandbookHtml.includes("令和8年11月2日（月）"), "uto-handbook.html に災害援護資金の申請期限（令和8年11月2日）がありません");
assert.ok(utoHandbookHtml.includes("国保年金係"), "uto-handbook.html に市民保険課 国保年金係の表記がありません");
assert.ok(!utoHandbookHtml.includes("修理期間 令和8年10月27日"), "uto-handbook.html に住家の緊急修理の旧期限（10月27日）が残っています");

const utoInterestHtml = stripTags(read("uto-interest-subsidy.html"));
assert.ok(!utoInterestHtml.includes("現在様式準備中"), "uto-interest-subsidy.html に「現在様式準備中」が残っています");
assert.ok(utoInterestHtml.includes("2月26日"), "uto-interest-subsidy.html に申請期限（2月26日）がありません");

// 4. 宇城市 支援ガイド・相談会ガイド
const ukiSupportHtml = stripTags(read("uki-support.html"));
assert.ok(ukiSupportHtml.includes("11月25日で終了") && ukiSupportHtml.includes("原本"), "uki-support.html に災害ごみ一般受入の終了（11/25）・証明書原本の記載がありません");
assert.ok(ukiSupportHtml.includes("12月21日(月)・22日(火)・23日(水)・25日(金)"), "uki-support.html に仮置場 特別開場の搬入日がありません");
// 申請期限（12/24）を過ぎたので「終了しました」と表示する（受付中に見せない）
assert.ok(ukiSupportHtml.includes("搬入許可証の申請は12月24日(木)で終了しました") && ukiSupportHtml.includes("本庁新館"), "uki-support.html に搬入許可証の申請期限（12/24終了）・受付場所がありません");
assert.ok(!ukiSupportHtml.includes("搬入許可証の申請は12月24日(木)まで"), "uki-support.html に締切後の搬入許可証申請が受付中に見える表記が残っています");
assert.ok(ukiSupportHtml.includes("年末年始 12月29日(火)〜1月3日(日)は休み") && ukiSupportHtml.includes("0964-27-8002"), "uki-support.html に被災者サポートダイヤルの年末年始休み（12/29〜1/3）がありません");
assert.ok(!ukiSupportHtml.includes("稲川グラウンド（小川町）：11月25日まで受入"), "uki-support.html に特別開場前の旧表記（稲川グラウンド11/25まで受入）が残っています");
assert.ok(ukiSupportHtml.includes("令和8年11月30日（月）をもって終了") && ukiSupportHtml.includes("ムービングハウス"), "uki-support.html に建設型応急住宅の受付終了（11/30）の案内がありません");
assert.ok(ukiSupportHtml.includes("賃貸型応急住宅"), "uki-support.html に建設型終了後の代替（賃貸型応急住宅）の案内がありません");
assert.ok(ukiSupportHtml.includes("10月31日（土）をもって終了"), "uki-support.html に災害ボランティア受付終了の記載がありません");
// 12月9日時点の市公式資料で確認した期限
assert.ok(ukiSupportHtml.includes("令和8年12月14日現在"), "uki-support.html の情報源の基準日（令和8年12月14日現在）がありません");
assert.ok(ukiSupportHtml.includes("令和8年12月26日（土）まで"), "uki-support.html に緊急修理の完了報告期限（12/26）がありません");
assert.ok(ukiSupportHtml.includes("申請期限は令和9年8月31日（火）"), "uki-support.html に保育料の減免の申請期限がありません");
assert.ok(!ukiSupportHtml.includes("令和8年11月23日時点"), "uki-support.html に旧版（11月23日時点）の基準日が残っています");

const ukiLivingHtml = stripTags(read("uki-living-support.html"));
assert.ok(ukiLivingHtml.includes("受付期限は令和9年1月29日（金）"), "uki-living-support.html に中小企業等利子補給補助金の受付期限がありません");

const ukiConsultHtml = stripTags(read("uki-consultation.html"));
assert.ok(ukiConsultHtml.includes("11月23日"), "uki-consultation.html に11月23日祝日の休止注記がありません");

const hikawaDemHtml = stripTags(read("hikawa-demolition.html"));
assert.ok(hikawaDemHtml.includes("月〜土曜受付（日曜・祝日除く）"), "hikawa-demolition.html に11月以降の月〜土曜受付がありません");
assert.ok(!hikawaDemHtml.includes("土日祝日も受付中"), "hikawa-demolition.html に11月以降と異なる土日祝受付表記が残っています");

const yatsushiroLivingHtml = stripTags(read("yatsushiro-living-support.html"));
assert.ok(yatsushiroLivingHtml.includes("被災者応援ガイドブック第12版"), "yatsushiro-living-support.html に公式第12版表記がありません");
assert.ok(yatsushiroLivingHtml.includes("全62制度"), "yatsushiro-living-support.html に第12版の制度数（全62制度）がありません");
assert.ok(!yatsushiroLivingHtml.includes("全58制度の対象・金額・期限・条件・相談先を完全網羅"), "yatsushiro-living-support.html に第8版由来の完全網羅表現が残っています");

// 5. 熊本市 支援ガイド
const kumamotoSupportHtml = stripTags(read("kumamoto-support.html"));
assert.ok(kumamotoSupportHtml.includes("令和9年（2027年）3月31日"), "kumamoto-support.html にり災証明書延長期限（令和9年3月31日）がありません");
assert.ok(kumamotoSupportHtml.includes("令和9年（2027年）5月31日"), "kumamoto-support.html に災害援護資金延長期限（令和9年5月31日）がありません");

const risaiHtml = read("risai-certificate.html");
assert.ok(risaiHtml.includes("https://www.town.kumamoto-nishiki.lg.jp/"), "risai-certificate.html に錦町の現行公式ドメインがありません");
assert.ok(risaiHtml.includes("https://www.town.kumamoto-takamori.lg.jp/"), "risai-certificate.html に高森町の現行公式ドメインがありません");
assert.ok(!risaiHtml.includes("https://www.town.nishiki.lg.jp/") && !risaiHtml.includes("https://www.town.takamori.kumamoto.jp/"), "risai-certificate.html に旧公式ドメインが残っています");

// 6. 監視台帳とレポートの存在検証
assert.ok(fs.existsSync(new URL("../sources/guide-official-watch.json", import.meta.url)), "sources/guide-official-watch.json が存在しません");
const watchConfig = JSON.parse(read("sources/guide-official-watch.json"));
assert.ok(Array.isArray(watchConfig.targets) && watchConfig.targets.length >= 27, "公式監視対象が27件以上登録されている必要があります");
assert.ok(watchConfig.targets.some(target => target.id === "uki-support-overview" && target.guidePages.includes("uki-support.html")), "宇城市の支援制度概要を優先監視してください");

// 7. 全ガイドページ上部の「公式情報 参照基準バー」網羅検証
const orgSiteJs = read("org-site.js");
assert.ok(orgSiteJs.includes("org-freshness-bar"), "org-site.js に公式情報参照基準バー（.org-freshness-bar）の描画処理がありません");
for (const page of [
  "demolition.html", "uto-demolition.html", "uki-demolition.html", "kumamoto-demolition.html", "hikawa-demolition.html", "yatsushiro-demolition.html",
  "uto-support.html", "uto-handbook.html", "uto-housing.html", "uto-repair.html", "uto-waste.html", "uto-interest-subsidy.html", "uto-jizokuka.html", "uto-public-services.html",
  "uki-support.html", "uki-living-support.html", "uki-einou-saikai.html", "uki-consultation.html", "uki-public-services.html",
  "yatsushiro-support.html", "yatsushiro-living-support.html", "yatsushiro-well-repair.html", "yatsushiro-loan.html", "yatsushiro-rebuild.html", "yatsushiro-safetynet4.html", "yatsushiro-public-services.html",
  "hikawa-support.html", "hikawa-living-support.html", "hikawa-interest-subsidy.html", "hikawa-public-services.html",
  "kumamoto-support.html", "kumamoto-living-support.html", "kumamoto-saishuppatsu.html",
  "temporary-housing.html", "risai-certificate.html", "priority-support-summary.html", "municipality-support-compare.html"
]) {
  assert.ok(orgSiteJs.includes(`'${page}':`), `org-site.js の guideSourceMeta に ${page} の参照基準表記がありません`);
}

console.log(`ガイドページ横断最新性・整合性テスト OK（監視台帳 ${watchConfig.targets.length}件・参照基準バー37ページ網羅・横断チェック完了）`);

// 氷川町の建設型応急住宅 2次募集は12/18必着で締切（町の12/11案内）。受付中に見せない
const hikawaSupportHtml = stripTags(read("hikawa-support.html"));
assert.ok(hikawaSupportHtml.includes("2次募集は、12月18日（金）必着で締め切られました"), "hikawa-support.html に建設型応急住宅2次募集の締切（12/18）がありません");
assert.ok(!hikawaSupportHtml.includes("追加募集が行われています") && !hikawaSupportHtml.includes("追加募集中"), "hikawa-support.html に締切済みの建設型応急住宅募集が受付中に見える表記が残っています");
assert.ok(!read("temporary-housing.html").includes("第2次募集は12月4日で終了"), "temporary-housing.html に氷川町2次募集の誤った締切日（12/4）が残っています");
// 八代市が12月23日現在版へ差し替えた井戸業者一覧の旧PDF（404）
assert.ok(!read("yatsushiro-well-repair.html").includes("161523_up_1227hdh6.pdf"), "yatsushiro-well-repair.html に削除済みの業者一覧PDFへのリンクがあります");
for (const page of ["uki-support.html", "uki-living-support.html"]) {
  assert.ok(!read(page).includes("resource.php?e=cff674c1324"), page + " に旧PDFへの直リンクがあります");
}
assert.ok(watchConfig.targets.some(t => t.id === "uki-temp-housing" && t.url.endsWith("/2663173")));

for (const [page, claims] of Object.entries({
  "uto-support.html": ["1018/16830.html"],
  "uki-living-support.html": ["2666105", "2654249", "2652528", "2647579", "令和9年2月診療分", "令和9年2月サービス利用分"],
  "hikawa-living-support.html": ["kiji0036802", "kiji0036918", "令和9年2月サービス利用分"],
  "yatsushiro-living-support.html": ["kiji00327518", "1井戸につき年2回"],
  "uki-einou-saikai.html": ["令和9年1月29日", "令和9年2月26日", "第6回の締切は未定"],
  "yatsushiro-well-repair.html": ["令和9年1月4日以降は平日のみ", "令和9年7月27日まで", "161523_up_02x5ozr5.pdf", "対応業者一覧（12月23日現在）"],
  "kumamoto-support.html": ["令和9年3月31日まで申出書が不要"]
})) {
  for (const claim of claims) assert.ok(read(page).includes(claim), page + " の案内を確認してください " + claim);
}
