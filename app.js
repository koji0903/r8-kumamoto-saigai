// data/report-data.js は日々手で編集する。構文エラーや読み込み失敗で全ページが白紙になるのを避けるため、
// 描画全体を try で囲み、失敗したら公式サイトへの導線を出して知らせる。
const showDataError=err=>{
  console.error("[火の国レポート] データの読み込み・描画に失敗しました",err);
  document.body?.insertAdjacentHTML("afterbegin",
    `<div class="data-error" role="alert"><b>情報を表示できませんでした</b>`+
    `<p>ページの読み込みに問題が発生しています。お急ぎの場合は公式サイトをご確認ください。</p>`+
    `<a href="https://portal.bousai.pref.kumamoto.jp/" target="_blank" rel="noopener">防災情報くまもと ↗</a></div>`);
};

try{

document.body.classList.add("modern-site");

const {days,metrics,officialSources,municipalities,municipalEvents,supportCategories,supportEvents}=window.REPORT_DATA;
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
// 自治体間に表示上の序列を設けず、市町村名順で統一する。
const orderedMunicipalities=[...municipalities].sort((a,b)=>a.name.localeCompare(b.name,"ja"));
const municipalityReconstructionIds={"熊本市":"municipality_kumamoto","八代市":"municipality_yatsushiro","水俣市":"municipality_minamata","山鹿市":"municipality_yamaga","菊池市":"municipality_kikuchi","宇土市":"municipality_uto","上天草市":"municipality_kamiamakusa","宇城市":"municipality_uki","天草市":"municipality_amakusa","合志市":"municipality_koshi","美里町":"municipality_misato","大津町":"municipality_ozu","菊陽町":"municipality_kikuyo","西原村":"municipality_nishihara","御船町":"municipality_mifune","嘉島町":"municipality_kashima","益城町":"municipality_mashiki","甲佐町":"municipality_kosa","氷川町":"municipality_hikawa","芦北町":"municipality_ashikita","津奈木町":"municipality_tsunagi"};
const municipalityNote=document.querySelector(".municipality-equality-note");
if(municipalityNote){const officialFeedLink=document.createElement("a");officialFeedLink.className="button";officialFeedLink.href="municipalities.html?tab=updates";officialFeedLink.textContent="市町村の公式発信を時系列で見る →";municipalityNote.append(officialFeedLink)}
// 値がない（null）のは「調べている途中」ではなく、その日の資料に数値が載っていないということ
const fmt=n=>n==null?"資料に記載なし":n.toLocaleString("ja-JP");
// 値がないときは「資料に記載なし戸」とならないよう単位を付けない
const fmtUnit=(n,unit)=>n==null?fmt(n):`${fmt(n)}<small>${unit}</small>`;
const statDisplay=(day,key)=>key==="outages"&&day.stats.outageStatus?day.stats.outageStatus:key==="waterOutages"&&day.stats[key]==null?"資料に記載なし":fmt(day.stats[key]);
const dateLabel=(iso,full=true)=>new Intl.DateTimeFormat("ja-JP",full?{timeZone:"Asia/Tokyo",year:"numeric",month:"long",day:"numeric",weekday:"short"}:{timeZone:"Asia/Tokyo",month:"numeric",day:"numeric"}).format(new Date(`${iso}T00:00:00+09:00`));
const latest=days.at(-1);
const SITE_NAME="よか隊ネット熊本　災害・支援状況レポート";

// 全ページ共通の名称・位置づけ。HTMLに残る旧名称やページ固有タイトルも表示時に統一する。
document.querySelectorAll(".brand").forEach(brand=>{
  const mark=brand.querySelector(".brand-mark");
  const label=brand.querySelector("span:last-child");
  if(mark) mark.textContent="よ";
  if(label) label.innerHTML=`よか隊ネット熊本<br><b>災害・支援状況レポート</b>`;
});
document.title=document.title.includes("｜")
  ? `${document.title.split("｜")[0]}｜${SITE_NAME}`
  : SITE_NAME;
document.querySelector('meta[property="og:site_name"]')?.setAttribute("content",SITE_NAME);
document.querySelector('meta[property="og:title"]')?.setAttribute("content",document.title);
document.querySelector('meta[property="og:image:alt"]')?.setAttribute("content",`${SITE_NAME}｜令和8年熊本地震の災害・支援情報アーカイブ`);
const labelTranslations={
  "CURRENT SITUATION":"現在の状況","INFORMATION MENU":"情報メニュー","OFFICIAL INFORMATION":"公的情報",
  "BY MUNICIPALITY":"市町村別","OFFICIAL MUNICIPAL UPDATES":"市町村の公式発信","COVERAGE":"収集状況",
  "METHOD & SOURCE":"掲載基準と出典","FOR AFFECTED PEOPLE":"被災された方へ","FOR SUPPORTERS":"支援する方へ",
  "DAILY ARCHIVE":"日ごとの記録","MEETING ARCHIVE":"会議記録","SUPPORT BY FIELD":"支援分野別",
  "PUBLIC INFORMATION":"公的情報","DISASTER GUIDE":"制度・生活再建","DISASTER TERMS":"災害用語"
};
document.querySelectorAll(".kicker,.eyebrow").forEach(label=>{const translated=labelTranslations[label.textContent.trim()];if(translated)label.textContent=translated});

const siteHeader=document.querySelector(".site-header");
const headerNav=siteHeader?.querySelector("nav");
const hasOrganizationHeader=Boolean(siteHeader?.querySelector(".org-header-inner"));
if(!hasOrganizationHeader&&headerNav&&!headerNav.querySelector('a[href^="municipalities.html?tab=updates"]')){
  const link=document.createElement("a");link.href="municipalities.html?tab=updates";link.textContent="市町村公式発信";
  if(location.pathname.endsWith("municipality-updates.html")||(location.pathname.endsWith("municipalities.html")&&new URLSearchParams(location.search).get("tab")==="updates"))link.setAttribute("aria-current","page");
  headerNav.querySelector("a")?.after(link);
}
if(!hasOrganizationHeader&&siteHeader&&headerNav&&!siteHeader.querySelector(".mobile-menu-toggle")){
  headerNav.id="mainNavigation";headerNav.classList.add("enhanced-nav");
  const toggle=document.createElement("button");toggle.type="button";toggle.className="mobile-menu-toggle";toggle.setAttribute("aria-controls",headerNav.id);toggle.setAttribute("aria-expanded","false");
  toggle.innerHTML='<svg class="menu-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="close-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg><span>メニュー</span>';
  toggle.onclick=()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));headerNav.classList.toggle("is-open",open)};
  siteHeader.insertBefore(toggle,headerNav);
}
if(siteHeader&&!document.querySelector(".archive-source-policy")){
  const policy=document.createElement("aside");
  policy.className="archive-source-policy";
  policy.setAttribute("aria-label","本サイトの位置づけと一次情報の確認");
  policy.innerHTML=`<div><b>本サイトは災害・支援情報のアーカイブです</b><p>「火の国会議」議事録を中核に、熊本県災害対策本部と各市町村の公式情報を、出典・確認時点とともに整理しています。本サイト自体は行政機関等が発信する一次情報ではありません。</p></div><nav aria-label="一次情報へのリンク"><a href="meetings.html">火の国会議議事録</a><a href="municipalities.html?tab=updates">市町村公式発信</a><a href="official.html">国・県・市町村の一次情報</a><a href="https://portal.bousai.pref.kumamoto.jp/" target="_blank" rel="noopener">防災情報くまもと ↗</a></nav><p class="archive-source-warning"><b>参照時の注意</b> 避難、安否、支援活動、制度申請などの判断前には、リンク先の一次情報で発表時刻・対象地域・受付条件を必ず再確認してください。</p>`;
  const disasterPortal=document.querySelector(".disaster-portal");
  if(location.pathname.endsWith("disaster.html")&&disasterPortal){
    disasterPortal.after(policy);
  }else{
    document.querySelector("main")?.after(policy);
  }
}

const topNotice=document.querySelector(".notice p");
if(topNotice) topNotice.innerHTML=`<b>火の国会議の生の現場情報を軸に、公的な一次情報を紐づけて保存しています。</b> このページは記録・検索のためのアーカイブであり、緊急情報や行政の公式発表に代わるものではありません。`;

if($("#officialTopicsGrid")){
  const topics=window.OFFICIAL_TOPICS;
  const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const compactDate=item=>{const date=new Date(`${item.date}T00:00:00+09:00`);return `<time datetime="${esc(item.date)}">${date.getMonth()+1}/${date.getDate()}</time>${item.time?`<small>${esc(item.time)}</small>`:""}`};
  const topicItem=(item,label)=>`<a class="topic-item" href="${esc(item.url)}" target="_blank" rel="noopener"><span class="topic-date">${compactDate(item)}</span><span class="topic-copy"><span class="topic-chip">${esc(label)}</span><b>${esc(item.title)}</b></span><span class="topic-arrow" aria-hidden="true">↗</span></a>`;
  const icons={national:'<path d="M4 20h16M6 20V9l6-5 6 5v11M9 12h6M9 16h6"/>',prefecture:'<path d="M4 20h16M6 20V6h12v14M9 10h2m2 0h2m-6 4h2m2 0h2"/>',municipal:'<path d="M3 20h18M5 20V10l7-5 7 5v10M9 20v-6h6v6"/>'};
  const group=(key,title,items,moreUrl,moreLabel)=>`<section class="topics-group ${key}"><header><div class="topics-group-title"><span class="topics-group-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg></span><h3>${title}</h3></div><a href="${moreUrl}">${moreLabel} →</a></header><div class="topic-list">${items.map(item=>topicItem(item,key==="municipal"?`${item.municipality}・${item.category}`:item.kind)).join("")}</div></section>`;
  if(topics?.national?.length&&topics?.prefecture?.length){
    $("#officialTopicsGrid").innerHTML=group("national","国からの最新情報",topics.national,"official.html","国の情報一覧")+group("prefecture","熊本県からの最新情報",topics.prefecture,"https://www.pref.kumamoto.jp/soshiki/1/274517.html","熊本県")+group("municipal","市町村からの最新発表",topics.municipalities.slice(0,8),"municipalities.html?tab=updates","全自治体");
    const retrieved=new Date(topics.metadata.retrievedAt);
    $("#officialTopicsUpdated").textContent=`公式サイト確認：${new Intl.DateTimeFormat("ja-JP",{timeZone:"Asia/Tokyo",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(retrieved)}`;
  }else{
    $("#officialTopicsGrid").innerHTML='<p class="topics-loading">最新トピックスを表示できません。公的情報一覧から一次情報をご確認ください。</p>';
  }
}

// メインメニューは各HTMLに静的に置いてある（JS無効でも動く）。ここでは組み立てない。

// ここはサイト全体の更新時刻ではなく、主要集計の基準日を示す。
// 自治体発信・避難所はそれぞれのページで、公式データの取得日時に置き換える。
if($("#updated")){
  const hq=window.HQ_LATEST;
  $("#updated").textContent=hq
    ? `県集計 ${dateLabel(hq.date)} ${hq.time}時点`
    : `会議記録 ${dateLabel(latest.date)}時点`;
}
if($("#latest-title")){
  $("#latest-title").textContent=latest.headline;
  $("#latest-time").textContent=`${dateLabel(latest.date)} 第${latest.meeting}回会議時点`;
  $("#latestPdf").href=`meetings.html?meeting=${latest.meeting}`;
  $("#latest-stats").innerHTML=[["避難者",latest.stats.evacuees,"人"],["避難所",latest.stats.shelters,"か所"],["住家被害",latest.stats.homes,"棟"],["断水",latest.stats.waterOutages,"戸"]].map(([l,v,u])=>`<div><dt>${l}</dt><dd>${fmtUnit(v,u)}</dd></div>`).join("");
}
const heroActions=document.querySelector(".summary-hero .hero-actions");
if(heroActions&&!heroActions.querySelector('a[href^="municipalities.html?tab=updates"]'))heroActions.insertAdjacentHTML("afterbegin",'<a class="button official-feed-button" href="municipalities.html?tab=updates">市町村の公式発信を見る</a>');
const homeHero=document.querySelector(".summary-hero");
if(homeHero&&!homeHero.querySelector(".home-search")){
  document.body.classList.add("home-redesign");
  const heroTitle=homeHero.querySelector("h1");
  if(heroTitle)heroTitle.innerHTML='令和8年熊本地震<br><em>被災地のいまを知り、支援につなぐ</em>';
  const lead=homeHero.querySelector(".lead");
  if(lead)lead.textContent="火の国会議の現場情報と、県・市町村の一次情報を統合し、現在進行中の被災状況と支援の動きをお伝えします。";
  const icon=paths=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const categories=[
    ["避難・安全","避難所・道路・安全情報","shelters.html","sky",icon('<path d="M12 3 4.5 6v5.4c0 4.7 3.2 8 7.5 9.6 4.3-1.6 7.5-4.9 7.5-9.6V6L12 3Z"/><path d="m9 12 2 2 4-4"/>')],
    ["ライフライン","断水・給水・電気・ガス","#situationTitle","cyan",icon('<path d="M12 2.8S6.5 9.1 6.5 14a5.5 5.5 0 0 0 11 0C17.5 9.1 12 2.8 12 2.8Z"/><path d="M9.5 15.2a2.8 2.8 0 0 0 2.5 1.5"/>')],
    ["住まい・証明","仮設住宅・住宅支援・罹災証明","temporary-housing.html","amber",icon('<path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z"/><path d="M9 20v-6h6v6M8 8.5h8"/>')],
    ["ごみ・生活","災害ごみ・入浴・暮らし","support.html","emerald",icon('<path d="M4 7h16M9 3h6l1 4H8l1-4ZM6.5 7l1 14h9l1-14M10 11v6M14 11v6"/>')],
    ["施設・学校","公共施設・学校・保育","municipalities.html?tab=updates","violet",icon('<path d="M3 10 12 5l9 5-9 5-9-5Z"/><path d="M6 12.2V17c3.5 2.4 8.5 2.4 12 0v-4.8M21 10v6"/>')],
    ["支援・制度","相談・給付・支援活動","affected.html","rose",icon('<path d="M12 20s-7-4.2-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.8-7 10-7 10Z"/><path d="M8.5 12h7M12 8.5v7"/>')]
  ];
  const discovery=document.createElement("div");discovery.className="home-discovery";
  discovery.innerHTML=`<form class="home-search" action="timeline.html" role="search"><label for="homeSearch">アーカイブ内を検索</label><div>${icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>')}<input id="homeSearch" name="q" type="search" placeholder="地域名、避難所、断水、罹災証明など"><button type="submit">検索</button></div></form><nav class="visual-category-nav" aria-label="主要カテゴリ">${categories.map(([name,description,url,tone,svg])=>`<a href="${url}" class="tone-${tone}"><span class="visual-icon">${svg}</span><span><b>${name}</b><small>${description}</small></span><svg class="category-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></a>`).join("")}</nav>`;
  homeHero.querySelector(".hero-copy")?.append(discovery);
}
if($("#casualtySummary")){
  // 人的被害はライフラインの数値と並べず、独立した枠で示す
  $("#casualtySummary").innerHTML=
    `<h3>人的被害</h3><div><p><span>人的被害（死亡を含む）</span><strong>${fmtUnit(latest.stats.injured,"人")}</strong></p>`+
    `<p><span>うち死者</span><strong>${fmtUnit(latest.stats.deaths,"人")}</strong></p></div>`+
    `<small>${dateLabel(latest.date)} 第${latest.meeting}回会議時点の県内合計。「人的被害」は死者を含む原資料の集計です。災害関連死の認定など、今後の調査により変動します。</small>`;
}
if($("#situationSnapshot")){
  const maxEvac=[...days].sort((a,b)=>b.stats.evacuees-a.stats.evacuees)[0],evacChange=latest.stats.evacuees==null?null:latest.stats.evacuees-maxEvac.stats.evacuees;
  // 断水の内訳自治体は data/report-data.js の waterOutageAreas から出す（記載を忘れた日は範囲を断定しない）
  const waterAreas=latest.stats.waterOutageAreas;
  const waterAreaNote=waterAreas?.length
    ? `${waterAreas.map(n=>n.replace(/[市町村]$/,"")).join("・")}の${waterAreas.length}${[...new Set(waterAreas.map(n=>n.slice(-1)))].join("")}合計`
    : latest.stats.waterOutages==null
      ? "この回の会議資料には断水戸数の記載がありません。いまの状況は各市町村の公式発表をご確認ください"
      : "会議資料に記載された県内の合計";
  $("#situationAsOf").textContent=`${dateLabel(latest.date)} 第${latest.meeting}回`;
  $("#situationPdf").href=encodeURI(latest.pdf);
  $("#situationSnapshot").innerHTML=`<article><span>最新会議の避難者</span><strong>${fmtUnit(latest.stats.evacuees,"人")}</strong><p>${evacChange==null?`記録期間内の最多は${dateLabel(maxEvac.date,false)}の${fmt(maxEvac.stats.evacuees)}人です`:`記録期間内最多の${dateLabel(maxEvac.date,false)}から ${fmt(Math.abs(evacChange))}人減`}</p></article><article><span>最新会議の開設避難所</span><strong>${fmtUnit(latest.stats.shelters,"か所")}</strong><p>${dateLabel(days[0].date,false)}の${fmt(days[0].stats.shelters)}か所${latest.stats.shelters==null?"が最初の会議の記録です":"から減少"}</p></article><article><span>住家被害</span><strong>${fmtUnit(latest.stats.homes,"棟")}</strong><p>最新資料の推定値。判定済み棟数とは定義が異なります</p></article><article><span>断水</span><strong>${fmtUnit(latest.stats.waterOutages,"戸")}</strong><p>${waterAreaNote}</p></article>`;
}

if($("#sectionLinks")){
  const links=[
    ["日ごとのまとめ","火の国会議から現場の変化を追う","timeline.html","日"],
    ["市町村の公式発信","7月28日以降の自治体発表を時系列で確認","municipalities.html?tab=updates","公"],
    ["自治体別に見る","被災市町村の情報を同じ基準で確認","municipalities.html","市"],
    ["議事録を読む","県の報告・災害VC・現地の声を回ごとに","meetings.html","録"],
    ["災害ボランティアセンター","市町別の閉所日・活動日と社協の相談先","volunteer-centers.html","ボ"],
    ["発信から読み解く","局面の移り変わり、水の復旧、5つの対応の流れ","official-timeline.html","解"]
  ];
  $("#sectionLinks").innerHTML=links.map(([h,p,u,m])=>`<a href="${u}"><span>${m}</span><div><h3>${h}</h3><p>${p}</p></div><b>→</b></a>`).join("");
  const icons={"日":'<svg viewBox="0 0 24 24"><path d="M6 3v3M18 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z"/></svg>',"公":'<svg viewBox="0 0 24 24"><path d="M4 20h16M6 20V9l6-5 6 5v11M9 12h6M9 15h6"/></svg>',"市":'<svg viewBox="0 0 24 24"><path d="M4 20h16M6 20V6h8v14M14 10h4v10M9 9h2M9 13h2M9 17h2"/></svg>',"録":'<svg viewBox="0 0 24 24"><path d="M7 3h10v4H7zM5 5H3v16h14v-2M8 10h9M8 14h9M8 18h6M17 6h4v15H7"/></svg>',"ボ":'<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9Z"/></svg>',"解":'<svg viewBox="0 0 24 24"><path d="M4 19h16M6 19v-6M11 19V7M16 19v-9M21 19V4"/></svg>'};
  $$("#sectionLinks>a>span").forEach(span=>{span.innerHTML=icons[span.textContent]||span.textContent});
}
const municipalitySummary=document.querySelector(".municipality-summary");
if(municipalitySummary&&!municipalitySummary.querySelector('a[href^="municipalities.html?tab=updates"]'))municipalitySummary.querySelector(".municipality-caveat")?.insertAdjacentHTML("beforebegin",'<a class="button official-feed-button" href="municipalities.html?tab=updates">市町村公式発信の時系列を見る</a>');
const supporterNeeds=document.querySelector(".supporter-needs");
if(supporterNeeds&&!supporterNeeds.querySelector('a[href="volunteer-centers.html"]'))supporterNeeds.insertAdjacentHTML("afterbegin",'<a href="volunteer-centers.html"><span>VC</span><h3>災害ボランティアセンター</h3><p>閉所日・活動日と社協の公式案内を確認</p><b>VC情報を見る →</b></a>');
const officialShortcut=document.querySelector(".official-shortcut");
if(officialShortcut&&!officialShortcut.querySelector('a[href^="municipalities.html?tab=updates"]'))officialShortcut.insertAdjacentHTML("beforeend",'<a class="button ghost" href="municipalities.html?tab=updates">市町村の発信記録へ</a>');
if($("#audienceUpdates")){
  const recent=[...supportEvents].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6);
  $("#audienceUpdates").innerHTML=recent.map(e=>`<article><time>${dateLabel(e.date)}</time><span>${supportCategories.find(c=>c.key===e.category)?.label||e.category}</span><h3>${e.title}</h3><p>${e.detail}</p><a href="${encodeURI(`${e.pdf}#page=${e.page}`)}" target="_blank" rel="noopener">会議資料 p.${e.page} ↗</a></article>`).join("");
}

const footer=document.querySelector("footer");
if(footer&&!document.querySelector(".site-directory")){
  const directory=document.createElement("section");directory.className="site-directory";directory.setAttribute("aria-label","サイト内リンク");
  directory.innerHTML=`<div><b>火の国会議</b><a href="timeline.html">日ごとのまとめ</a><a href="meetings.html">議事録（全文）</a></div><div><b>被災された方</b><a href="shelters.html">稼働避難所</a><a href="guide.html">制度・生活再建</a><a href="terms.html">災害用語集</a></div><div><b>支援する方</b><a href="volunteer-centers.html">災害ボランティアセンター</a><a href="support.html">支援分野別</a><a href="municipalities.html">自治体別</a><a href="supporters.html">支援者向け入口</a></div><div><b>一次情報・出典</b><a href="municipalities.html?tab=updates">市町村の公式発信</a><a href="official.html">国・熊本県・市町村</a><a href="meetings.html">火の国会議 原本PDF</a><a href="https://portal.bousai.pref.kumamoto.jp/" target="_blank" rel="noopener">防災情報くまもと ↗</a></div>`;
  footer.before(directory);
}
if($("#recentUpdates")) $("#recentUpdates").innerHTML=[...days].reverse().slice(0,3).map(d=>`<article><time datetime="${d.date}">${dateLabel(d.date)}</time><span>第${d.meeting}回</span><h2>${d.headline}</h2><p>${d.summary}</p><a href="timeline.html">活動記録を時系列で見る →</a></article>`).join("");
if($("#metricTabs")){
  let activeMetric="evacuees";
  // 集計定義が変わった箇所では折れ線をつながない。前後の値は直接比較できない。
  const metricBreakDates={outages:new Set(["2026-08-01"]),homes:new Set(["2026-08-03"])};
  const renderMetrics=()=>{$("#metricTabs").innerHTML=metrics.map(m=>`<button class="metric-button ${m.key===activeMetric?"active":""}" data-key="${m.key}" aria-pressed="${m.key===activeMetric}"><span>${m.label}</span><strong>${statDisplay(latest,m.key)}</strong>${latest.stats[m.key]==null?"":` ${m.unit}`}</button>`).join("");$$('.metric-button').forEach(b=>b.onclick=()=>{activeMetric=b.dataset.key;renderMetrics();renderChart()})};
  // 変化量の起点(baseIdx)は指標ごとに違う（住家被害は7/31〜、断水は8/3〜）。
  // 「記録開始比」だと全期間の変化に見えるので、比較の起点になった日を表示する。
  // 日付ラベルは枠の幅に収まる間隔で間引き、最新日は必ず出す。
  // 1frは文字幅より縮まないため、日数が増えると1024px前後で横にはみ出していた。
  const renderChartDates=()=>{
    const box=$("#chartDates");if(!box)return;
    const width=box.clientWidth||box.parentElement?.clientWidth||600;
    const step=Math.max(1,Math.ceil(days.length*46/width));
    box.style.gridTemplateColumns=`repeat(${days.length},minmax(0,1fr))`;
    box.innerHTML=days.map((d,i)=>`<span>${(days.length-1-i)%step===0?dateLabel(d.date,false):""}</span>`).join('');
  };
  const renderChart=()=>{
    const metric=metrics.find(m=>m.key===activeMetric),
          values=days.map(d=>d.stats[activeMetric]),
          valid=values.filter(v=>v!=null),
          max=Math.max(...valid)*1.14,
          W=1000,
          H=220,
          padX=24,
          topPad=34,
          botPad=22,
          pts=values.map((v,i)=>v==null?null:{x:padX+i*(W-padX*2)/(values.length-1),y:(H-botPad)-(v/max)*(H-topPad-botPad),v,i,date:days[i].date});
    const segs=[];let cur=[];
    pts.forEach((p,i)=>{
      if(metricBreakDates[activeMetric]?.has(days[i].date)&&cur.length){segs.push(cur);cur=[]}
      if(p)cur.push(p);else if(cur.length){segs.push(cur);cur=[]}
    });
    if(cur.length)segs.push(cur);

    // 数値ラベルの重なり防止：最新値・起点・節目を優先し、70px以上の十分な間隔がある点のみラベル表示
    const validPts=pts.filter(p=>p!=null);
    const lastValid=validPts[validPts.length-1];
    const labeledSet=new Set();
    if(lastValid) labeledSet.add(lastValid);
    if(validPts.length>0) labeledSet.add(validPts[0]);
    pts.forEach((p,i)=>{
      if(p&&metricBreakDates[activeMetric]?.has(days[i].date)) labeledSet.add(p);
    });

    let lastX=-999;
    validPts.forEach(p=>{
      if(p===lastValid) return;
      if(labeledSet.has(p)){lastX=p.x;return}
      const distToLast=lastValid?(lastValid.x-p.x):999;
      const distToPrev=p.x-lastX;
      if(distToPrev>=72&&distToLast>=72){
        labeledSet.add(p);
        lastX=p.x;
      }
    });

    const pointsSvg=pts.map(p=>{
      if(!p) return '';
      const isLatest=p===lastValid;
      const hasLabel=labeledSet.has(p);
      const d=days[p.i];
      const tooltip=`${dateLabel(d.date,false)}: ${fmt(p.v)} ${metric.unit}`;
      const label=hasLabel?`<text x="${p.x}" y="${p.y-12}" text-anchor="middle" font-size="12" font-weight="${isLatest?'bold':'600'}" fill="${isLatest?'#0f172a':'#334155'}" stroke="#ffffff" stroke-width="4" stroke-linejoin="round" paint-order="stroke fill">${fmt(p.v)}</text>`:'';
      return `<g class="chart-point" data-idx="${p.i}" style="cursor:pointer;"><circle cx="${p.x}" cy="${p.y}" r="${isLatest?6:5}" fill="${isLatest?metric.color:'#ffffff'}" stroke="${metric.color}" stroke-width="3"/><circle cx="${p.x}" cy="${p.y}" r="15" fill="transparent"><title>${tooltip}</title></circle>${label}</g>`;
    }).join('');

    $("#chart").innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M${padX} ${H-botPad}H${W-padX}" stroke="#d9ded8" stroke-width="1"/>${segs.map(s=>`<polyline fill="none" stroke="${metric.color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" points="${s.map(p=>`${p.x},${p.y}`).join(' ')}"/>`).join('')}${pointsSvg}</svg>`;

    renderChartDates();

    const resetHeader=()=>{
      $("#chartLabel").textContent=metric.label;
      $("#chartLatest").textContent=latest.stats[activeMetric]==null?statDisplay(latest,activeMetric):`${fmt(latest.stats[activeMetric])} ${metric.unit}`;
    };
    resetHeader();

    // ホバー時にその日の数値をプレビュー表示
    $$("#chart .chart-point").forEach(el=>{
      const idx=el.dataset.idx;
      if(idx==null) return;
      const d=days[idx],val=d.stats[activeMetric];
      el.addEventListener("mouseenter",()=>{
        $("#chartLabel").textContent=`${metric.label}（${dateLabel(d.date,false)}時点）`;
        $("#chartLatest").textContent=val==null?statDisplay(d,activeMetric):`${fmt(val)} ${metric.unit}`;
      });
      el.addEventListener("mouseleave",resetHeader);
    });

    const baseIdx=values.findIndex(v=>v!=null),diff=valid.at(-1)-valid[0],hasDefinitionBreak=metricBreakDates[activeMetric]?.size;
    $("#chartChange").textContent=latest.stats[activeMetric]==null?"最新報告は定量値なし":hasDefinitionBreak?"定義変更箇所で折れ線を分割":`${dateLabel(days[baseIdx].date,false)}比 ${diff>0?"+":""}${fmt(diff)} ${metric.unit}`;
    if($("#trendTable"))$("#trendTable").innerHTML=`<table><thead><tr><th>会議日</th><th>会議</th><th>${metric.label}</th></tr></thead><tbody>${days.map(d=>`<tr><td>${dateLabel(d.date,false)}</td><td>第${d.meeting}回</td><td>${d.stats[activeMetric]==null?statDisplay(d,activeMetric):`${fmt(d.stats[activeMetric])} ${metric.unit}`}</td></tr>`).join('')}</tbody></table>`;
  };
  renderMetrics();renderChart();
  let chartDatesTimer;
  window.addEventListener("resize",()=>{clearTimeout(chartDatesTimer);chartDatesTimer=setTimeout(renderChartDates,150)});
}

if($("#timelineList")){
  const timelineTools=document.querySelector(".timeline-tools");
  if(timelineTools&&!document.querySelector(".timeline-reading-guide"))timelineTools.insertAdjacentHTML("beforebegin",`<aside class="timeline-reading-guide" aria-label="日々の記録の読み方"><div><span>1</span><p><b>日付と発災日</b><small>いつの記録かを確認</small></p></div><div><span>2</span><p><b>状況と主な対応</b><small>数値と動きを大きく表示</small></p></div><div><span>3</span><p><b>現場報告と原資料</b><small>詳しい根拠まで確認できます</small></p></div></aside>`);
  const topics=["すべて",...new Set(days.flatMap(d=>d.topics))];let activeTopic="すべて",activePeriod="all";
  const periods={week1:["2026-07-28","2026-08-03"],week23:["2026-08-04","2026-08-17"],week4:["2026-08-18","9999-12-31"]};
  const inPeriod=d=>!periods[activePeriod]||(d.date>=periods[activePeriod][0]&&d.date<=periods[activePeriod][1]);
  const dailyDetails=d=>{const support=supportEvents.filter(event=>event.date===d.date),municipal=municipalEvents.filter(event=>event.date===d.date);return support.length?support:municipal.map(event=>({...event,category:event.category,page:event.page||1,pdf:event.pdf||d.pdf}))};
  const metricDefs=[["evacuees","避難者","人"],["shelters","避難所","か所"],["deaths","死者","人"],["injured","人的被害","人"],["homes","住家被害","棟"],["waterOutages","断水","戸"]];
  const changeLabel=(d,key,value)=>{const index=days.findIndex(day=>day.date===d.date),previous=days[index-1],definitionChanged=(key==="homes"&&d.date==="2026-08-03")||(key==="outages"&&d.date==="2026-08-01");if(definitionChanged)return"集計定義変更";const before=previous?.stats?.[key];if(typeof value!=="number"||typeof before!=="number")return"会議時点の値";const diff=value-before;return`前回比 ${diff>0?"+":""}${fmt(diff)}`};
  const renderStats=d=>`<section class="daily-snapshot" aria-label="${dateLabel(d.date,false)}の主な数値"><header><b>この日の状況</b><span>火の国会議の報告時点</span></header><dl>${metricDefs.map(([key,label,unit])=>{const value=d.stats[key];return value==null?"":`<div><dt>${label}</dt><dd>${fmt(value)}<small>${unit}</small></dd><span>${changeLabel(d,key,value)}</span></div>`}).join("")}${d.stats.outageStatus?`<div><dt>停電</dt><dd class="status-value">${d.stats.outageStatus}</dd><span>0件とは扱いません</span></div>`:""}</dl></section>`;
  const renderDetails=d=>{const events=dailyDetails(d);if(!events.length)return"";const cards=events.map(event=>{const category=supportCategories.find(item=>item.key===event.category)?.label||event.category;return `<article><div><span>${category}</span>${event.areas?.length?`<small>${event.areas.join("・")}</small>`:""}</div><h3>${event.title}</h3><p>${event.detail}</p><a href="${encodeURI(`${event.pdf}#page=${event.page}`)}" target="_blank" rel="noopener">議事録 p.${event.page} ↗</a></article>`});return `<section class="daily-field-report"><header><div><b>この日の現場報告</b><span>議事録で共有された支援・課題</span></div><strong>${events.length}件</strong></header><div>${cards.slice(0,4).join("")}</div>${cards.length>4?`<details><summary>その他${cards.length-4}件の報告を見る</summary><div>${cards.slice(4).join("")}</div></details>`:""}</section>`};
  // 一度に見せるのは10日分。検索としぼり込みは、まだ見せていない日も含む全件が対象
  const DAYS_PER_PAGE=10;let shownDays=DAYS_PER_PAGE;
  // 検索した言葉が折りたたみの中にだけあるときは、その日を開いておく
  const openFor=(d,q)=>Boolean(q)&&!`${d.headline}${d.summary}${d.topics.join('')}`.toLowerCase().includes(q);
  $("#timelineList").insertAdjacentHTML("beforebegin",'<p class="timeline-count" id="timelineCount" role="status"></p>');
  $("#timelineList").insertAdjacentHTML("afterend",'<button type="button" class="timeline-more" id="timelineMore" hidden></button>');
  $("#timelineList").removeAttribute("aria-live");
  const renderMore=total=>{const shown=Math.min(shownDays,total),rest=total-shown,more=$("#timelineMore");$("#timelineCount").textContent=total?`${total}日分のうち、新しい順に${shown}日分を表示`:"";more.hidden=rest<=0;more.textContent=`さらに${Math.min(DAYS_PER_PAGE,rest)}日分を表示する ↓`};
  $("#timelineMore").addEventListener("click",()=>{const from=shownDays;shownDays+=DAYS_PER_PAGE;renderTimeline();const next=$$("#timelineList .day-card h2")[from];if(next){next.tabIndex=-1;next.focus()}});
  const resetTimeline=()=>{shownDays=DAYS_PER_PAGE;renderTimeline()};
  const periodButtons=$$("#periodFilters [data-period]"),markPeriod=()=>periodButtons.forEach(b=>{const on=b.dataset.period===activePeriod;b.classList.toggle("is-active",on);b.setAttribute("aria-pressed",String(on))});
  periodButtons.forEach(b=>b.addEventListener("click",()=>{activePeriod=b.dataset.period;markPeriod();resetTimeline()}));markPeriod();
  let printState=null;
  window.addEventListener("beforeprint",()=>{printState=shownDays;shownDays=days.length;renderTimeline();$$("#timelineList details").forEach(x=>{x.open=true})});
  window.addEventListener("afterprint",()=>{if(printState==null)return;shownDays=printState;printState=null;renderTimeline()});
  const renderTimeline=()=>{const q=$("#search").value.trim().toLowerCase(),filtered=[...days].reverse().filter(d=>{const detailText=dailyDetails(d).map(event=>`${event.title}${event.detail}${event.areas?.join("")||""}`).join("");return inPeriod(d)&&(activeTopic==="すべて"||d.topics.includes(activeTopic))&&`${d.headline}${d.summary}${d.actions.join('')}${d.note}${d.topics.join('')}${detailText}`.toLowerCase().includes(q)});$("#timelineList").innerHTML=filtered.slice(0,shownDays).map(d=>`<article class="day-card"><div class="date-block"><time datetime="${d.date}">${dateLabel(d.date)}</time><strong>発災 ${d.disasterDay}日目</strong><span>第${d.meeting}回 火の国会議</span></div><div class="day-content"><div class="tags">${d.topics.map(t=>`<span class="tag">${t}</span>`).join('')}</div><h2>${d.headline}</h2><p>${d.summary}</p><details class="day-more"${openFor(d,q)?" open":""}><summary>この日の数値・対応・議事録を見る<span class="visually-hidden">（${dateLabel(d.date)}）</span></summary>${renderStats(d)}<section class="daily-actions"><header><b>この日に進んだ対応</b><span>会議で共有された主な動き</span></header><ul class="actions">${d.actions.map(a=>`<li>${a}</li>`).join('')}</ul></section>${renderDetails(d)}<div class="related-official"><span>関連する自治体の公式情報</span><div>${d.areas.map(name=>{const m=municipalities.find(x=>x.name===name);return `<a href="${m.url}" target="_blank" rel="noopener">${name} ↗</a>`}).join('')}</div></div><p class="day-note">注：${d.note}</p><div class="day-links"><a class="day-link" href="meetings.html?meeting=${d.meeting}">第${d.meeting}回の議事録を読む →</a><a class="day-link sub" href="${encodeURI(d.pdf)}" target="_blank" rel="noopener">原本PDF ↗</a></div></details></div></article>`).join('');renderMore(filtered.length);$("#noResults").hidden=filtered.length>0};
  const renderFilters=()=>{$("#topicFilters").innerHTML=topics.map(t=>`<button class="filter ${t===activeTopic?"active":""}" data-topic="${t}">${t}</button>`).join('');$$('.filter').forEach(b=>b.onclick=()=>{activeTopic=b.dataset.topic;renderFilters();resetTimeline()})};
  const initialQuery=new URLSearchParams(location.search).get("q");
  if(initialQuery)$("#search").value=initialQuery;
  $("#search").addEventListener("input",resetTimeline);renderFilters();renderTimeline();
}

if($("#archive")) $("#archive").innerHTML=[...days].reverse().map(d=>`<a class="archive-row" href="${encodeURI(d.pdf)}" target="_blank" rel="noopener"><time datetime="${d.date}">${dateLabel(d.date,false)}</time><span>第${d.meeting}回</span><b>${d.headline}</b><i>PDFを開く ↗</i></a>`).join('');
if($("#situationSource")) $("#situationSource").textContent=`出典：第${days[0].meeting}〜${latest.meeting}回 火の国会議資料。速報値を含み、調査・判定の進展で変動します。`;

if($("#officialPrimary")){
  const officialPrimary=$("#officialPrimary");
  if(!document.querySelector(".official-reading-guide"))officialPrimary.insertAdjacentHTML("beforebegin",`<aside class="official-reading-guide" aria-label="公的情報の確認方法"><div><span>国</span><p><b>政府の対応・支援制度</b><small>内閣府などの公式資料</small></p></div><div><span>県</span><p><b>熊本県全体の被害状況</b><small>災害対策本部の会議資料</small></p></div><div><span>市</span><p><b>避難・申請・地域情報</b><small>お住まいの市町村で確認</small></p></div></aside>`);
  $("#officialPrimary").innerHTML=officialSources.map(s=>`<a class="official-card" href="${s.url}" target="_blank" rel="noopener"><span>${s.level}</span><h3>${s.name}</h3><p>${s.description}</p><b>公式サイトを開く ↗</b></a>`).join('');
  const cabinet=document.createElement("section");cabinet.className="section official-section";cabinet.innerHTML=`<div class="hq-section-head"><div><p class="kicker">CABINET OFFICE</p><h2>内閣府の最新情報</h2><p>被害・政府対応のほか、非常災害対策本部と生活・生業再建支援チームの公式資料を確認できます。</p></div></div><div class="official-primary"><a class="official-card" href="https://www.bousai.go.jp/updates/r8kumamoto_jishin/status/index.html" target="_blank" rel="noopener"><span>8月7日 08:00現在</span><h3>被害状況・政府の対応</h3><p>内閣府の日次報告と過去分を確認できます。</p><b>公式資料一覧 ↗</b></a><a class="official-card" href="https://www.bousai.go.jp/updates/r8kumamoto_jishin/taisakukaigi.html" target="_blank" rel="noopener"><span>8月7日・第8回</span><h3>非常災害対策本会議</h3><p>政府の対応方針と省庁横断の取組資料です。</p><b>会議資料・議事録 ↗</b></a><a class="official-card" href="https://www.bousai.go.jp/updates/r8kumamoto_jishin/hisaisya_shien.html" target="_blank" rel="noopener"><span>8月7日・第6回</span><h3>生活・生業再建支援</h3><p>被災者生活と事業再建に関する政府チームの概要です。</p><b>支援チーム資料 ↗</b></a></div>`;
  $(".hq-meetings-section")?.before(cabinet);
  const renderMunicipalities=()=>{const q=$("#municipalitySearch").value.trim();$("#municipalityGrid").innerHTML=orderedMunicipalities.filter(m=>m.name.includes(q)).map(m=>`<a href="${m.url}" target="_blank" rel="noopener"><span>${m.name}</span><b>公式サイト ↗</b></a>`).join('')};
  $("#municipalitySearch").addEventListener("input",renderMunicipalities);renderMunicipalities();
}

if($("#municipalityDetail")){
  const municipalityPages={
    "熊本市":{support:[["kumamoto-saishuppatsu.html","くまもと事業者再出発支援補助金","施設・設備・車両の復旧補助率3/4（多重被災は定額5億円）、上限最大15億円。事前着手特例あり",false,false,"biz"],["kumamoto-support.html","被災者支援制度ガイド","証明・お金・住まい・生活・減免・事業を困りごとから確認"],["kumamoto-living-support.html","暮らしの支援・補助金 総合ガイド","住まい（耐震・空き家）・子育て（高校生医療費・保育料無償化）・福祉・地域・創業を条件から探す"]],records:[["hq-kumamoto.html","災害対策本部会議","市の対応と被害・避難の推移"]]},
    "八代市":{support:[["yatsushiro-support.html","被災者応援ガイドブック（第12版）","全62制度を対象・金額・期限・条件・必要書類から確認",false,false,"handbook"],["kumamoto-saishuppatsu.html","くまもと事業者再出発支援補助金","施設・設備・車両の復旧補助率3/4（多重被災は定額5億円）、上限最大15億円",false,false,"biz"],["yatsushiro-safetynet4.html","セーフティネット保証4号","売上減少事業者の信用保証・資金繰り支援（保証限度額別枠2.8億円）",false,false,"biz"],["yatsushiro-living-support.html","暮らしの支援・補助金 総合ガイド","住まい（八代産材）・子育て（高校生医療費・保育料無償化）・福祉・移住・創業を条件から探す"]],records:[["hq-yatsushiro.html","災害対策本部会議","市の対応と被害・避難の推移"]]},
    "宇土市":{support:[["uto-handbook.html","被災者支援制度ハンドブック 全69制度","市公式ハンドブックの全制度を判定・困りごと・種類から検索",false,false,"handbook"],["kumamoto-saishuppatsu.html","くまもと事業者再出発支援補助金","施設・設備・車両の復旧補助率3/4（多重被災は定額5億円）、上限最大15億円。事前着手特例・説明会",false,false,"biz"],["uto-jizokuka.html","小規模事業者持続化補助金＜災害支援枠＞","事業再建・店舗設備復旧（直接被害最大200万円／間接被害100万円）の申請ガイド",false,false,"biz"],["uto-support.html","暮らしの支援・補助金 総合ガイド","住まい・子育て・健康・福祉・産業・特別支援を条件から探す"],["uto-public-services.html","公的施設・市民サービス マップ","市役所・支所・警察・上下水道・ごみ処理・保健所・包括支援など全39施設"],["uto-housing.html","住まいの相談・再建支援","応急修理・みなし仮設・相談窓口"],["uto-repair.html","住宅の応急修理ガイド","対象・上限額・対象になる修理・写真・書類・流れ"],["uto-waste.html","災害ごみの持ち込み","ごみの種類、持込先、入場券配布場所"],["uto-bulletin.html","広報うと 災害臨時号","期限のある手続きと支援制度"]],records:[["hq-uto.html","災害対策本部会議","全公開資料から市の対応をたどる"]]},
    "宇城市":{support:[["kumamoto-saishuppatsu.html","くまもと事業者再出発支援補助金","施設・設備・車両の復旧補助率3/4（多重被災は定額5億円）、上限最大15億円",false,false,"biz"],["uki-einou-saikai.html","営農再開支援事業（ハード事業）","被災した農業用機械・ハウス・畜舎の修繕／再取得を9/10〜7/10で補助",false,false,"biz"],["uki-living-support.html","暮らしの支援・補助金 総合ガイド","住まい・子育て（医療無償化）・福祉・移住・創業を条件から探す"],["https://labs-dr.bosai.go.jp/uki/shien-navi","うき支援ナビ（市公式）","困りごと・判定・キーワードから支援検索（サポートダイヤル 0964-27-8002）",true],["uki-support.html","被災者支援制度ガイド","証明・住まい・お金・健康・片づけ・減免"]],records:[]},
    "氷川町":{support:[["kumamoto-saishuppatsu.html","くまもと事業者再出発支援補助金","施設・設備・車両の復旧補助率3/4（多重被災は定額5億円）、上限最大15億円",false,false,"biz"],["hikawa-living-support.html","暮らしの支援・補助金 総合ガイド","住まい（畳表張替・耐震）・子育て・福祉・移住・産業を条件から探す"],["https://hikawa-shien-torisetsu.jp/","被災者支援のトリセツ（町公式）","申請期限つきで制度・窓口を検索・案内",true],["hikawa-support.html","被災者支援制度一覧","証明書・住まい・支援金・毎日の生活"],["hikawa-demolition.html","被災家屋等の公費解体・自費解体ガイド","全壊〜半壊の申請手続き・予約電話・必要書類10点・自費解体"]],records:[]}
  };
  const municipalityHub=(name,id,url)=>{
    const pages=municipalityPages[name]||{},
          renderLink=([href,label,description,external,isTab,bizType])=>{
            const isBiz=bizType==="biz"||href.includes("saishuppatsu")||href.includes("jizokuka")||href.includes("safetynet")||href.includes("einou");
            if(isBiz){
              const badgeText=href.includes("saishuppatsu")?"★ 重要・商工業補助金（最大15億円）":href.includes("jizokuka")?"★ 重要・事業者補助金（最大200万円）":href.includes("einou")?"★ 農業・営農再開補助金":"★ 資金繰り・融資支援";
              return `<a href="${href}" class="municipality-hub-biz"${external?' target="_blank" rel="noopener"':''}${isTab?` data-tab-target="${isTab}"`:''}><span class="hub-biz-badge">${badgeText}</span><b>${label}</b><span class="hub-card-desc">${description}</span><i>申請ガイド・詳細を見る →</i></a>`;
            }
            const isHandbook=bizType==="handbook"||href.includes("handbook")||href==="uto-handbook.html";
            if(isHandbook){
              const badgeText=href.includes("uto-handbook")?"★ 市公式・被災者支援 全69制度":href.includes("yatsushiro-support")?"★ 市公式・被災者応援 全62制度":"★ 市公式・被災者支援制度ガイド";
              const ctaText=href.includes("uto-handbook")?"ハンドブックを開く（全制度検索） →":"ガイドブックを開く →";
              return `<a href="${href}" class="municipality-hub-handbook"${external?' target="_blank" rel="noopener"':''}${isTab?` data-tab-target="${isTab}"`:''}><span class="hub-handbook-badge">${badgeText}</span><b>${label}</b><span class="hub-card-desc">${description}</span><i>${ctaText}</i></a>`;
            }
            return `<a href="${href}"${external?' target="_blank" rel="noopener"':''}${isTab?` data-tab-target="${isTab}"`:''}><b>${label}</b><span>${description}</span><i>開く ${external?'↗':'→'}</i></a>`;
          },
          group=(title,type,items)=>`<section class="municipality-hub-group municipality-hub-${type}"><h3>${title}</h3><div>${items.map(renderLink).join('')}</div></section>`;
    return `<nav class="municipality-hub" aria-label="${name}の情報メニュー"><p><b>${name}の情報を目的から選ぶ</b><span>現在使う支援情報と、当時の対応記録を分けています。</span></p>${group("今使う支援情報","support",[[`reconstruction.html?municipality=${id}`,"暮らしの再建・支援制度","住まい、お金、申請、健康、家族、仕事から探す"],...(pages.support||[])])}${group("市町村からの公式発表","official",[[`#panelUpdates`,"公式発表（下のタブで表示中）","市町村が公開した最新記事と一次情報",false,"updates"],[url,`${name}公式サイト`,"最新の受付状況と行政窓口",true]])}${group("災害対応の記録","records",[[`#panelRecords`,"支援・会議の記録","会議資料から整理した被災状況と支援経過",false,"records"],...(pages.records||[])])}</nav>`;
  };
  const municipalitySection=document.querySelector(".municipality-section");
  if(municipalitySection&&!document.querySelector(".municipality-reading-guide"))municipalitySection.insertAdjacentHTML("beforebegin",`<section class="municipality-reading-guide" aria-label="自治体別情報の見方"><div><span>1</span><p><b>自治体を選ぶ</b><small>検索または一覧からお住まいの地域を選択</small></p></div><div><span>2</span><p><b>公式発表・被害状況を確認</b><small>タブで最新発表と統計を切り替え</small></p></div><div><span>3</span><p><b>支援制度・会議記録を見る</b><small>暮らしの再建ナビや活動経緯へ</small></p></div></section>`);

  const searchParams=new URLSearchParams(location.search);
  let selectedMunicipality=searchParams.get("name")||orderedMunicipalities[0].name;
  if(!municipalities.some(m=>m.name===selectedMunicipality))selectedMunicipality=orderedMunicipalities[0].name;

  let currentTab=searchParams.get("tab")||"updates";
  if(!["updates","hq","records"].includes(currentTab))currentTab="updates";

  let feedKeyword="";
  let feedCategory="すべて";

  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  const renderDetail=(didSwitch=false)=>{
    const municipality=municipalities.find(m=>m.name===selectedMunicipality),
          municipalityId=municipalityReconstructionIds[selectedMunicipality],
          events=municipalEvents.filter(e=>e.areas.includes(selectedMunicipality)).sort((a,b)=>b.date.localeCompare(a.date)),
          specific=events.filter(e=>e.category!=="制度"),
          latestMeetingDate=events[0]?.date;

    const updatesData=window.MUNICIPALITY_UPDATES;
    const mData=updatesData?.municipalities?.find(m=>m.name===selectedMunicipality);
    const allUpdates=mData?.updates||[];
    const latestUpdate=allUpdates[0];
    const hasRecentUpdate=latestUpdate&&(latestUpdate.date>="2026-09-06");

    const featured=selectedMunicipality==="熊本市"?`<div class="municipality-feature-list"><a class="municipality-feature" href="kumamoto-saishuppatsu.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 21h18M4 18h16M6 18v-7l6-4 6 4v7M10 14h4v4h-4z"/></svg></span><span><small>熊本県｜商工業再建</small><b>くまもと事業者再出発支援補助金</b><em>施設・設備・車両の復旧補助率3/4（多重被災定額5億円）、最大15億円</em></span><i>案内を見る →</i></a><a class="municipality-feature" href="kumamoto-support.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v5h4M9 12h6m-6 4h6"/></svg></span><span><small>熊本市｜被災された方へ</small><b>被災者支援制度ガイド</b><em>公式冊子145ページを、証明・お金・住まい・生活・減免・事業の困りごと別に整理</em></span><i>案内を見る →</i></a><a class="municipality-feature" href="hq-kumamoto.html"><span><small>熊本市｜災害対応の記録</small><b>災害対策本部会議のまとめ</b><em>市の対応と被害・避難の推移をたどる</em></span><i>記録を見る →</i></a></div>`:selectedMunicipality==="宇土市"?`<div class="municipality-feature-list"><a class="municipality-feature" href="kumamoto-saishuppatsu.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 21h18M4 18h16M6 18v-7l6-4 6 4v7M10 14h4v4h-4z"/></svg></span><span><small>宇土市・熊本県｜商工業再建</small><b>くまもと事業者再出発支援補助金</b><em>施設・設備・車両の復旧補助率3/4（多重被災定額5億円）、最大15億円。事前着手特例あり</em></span><i>案内を見る →</i></a><a class="municipality-feature" href="uto-jizokuka.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg></span><span><small>宇土市｜事業者支援</small><b>持続化補助金＜災害支援枠＞</b><em>直接被害最大200万円（定額あり）・間接被害100万円。対象要件と申請手順</em></span><i>案内を見る →</i></a><a class="municipality-feature" href="hq-uto.html"><span><small>宇土市｜災害対応の記録</small><b>災害対策本部会議のまとめ</b><em>全公開資料から、被害・避難の推移と市の対応をたどる</em></span><i>記録を見る →</i></a><a class="municipality-feature" href="uto-housing.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m3 12 9-8 9 8v9H3Z"/><path d="M8 21v-6h8v6M15 8l4-4 2 2-4 4"/></svg></span><span><small>宇土市｜住まいの重要情報</small><b>住まいの相談・再建支援ガイド</b><em>応急修理・みなし仮設・相談窓口を、現在の状況から確認</em></span><i>案内を見る →</i></a><a class="municipality-feature" href="uto-bulletin.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3h11l3 3v15H5Z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg></span><span><small>宇土市｜市の広報紙</small><b>広報うと 災害臨時号vol.1</b><em>り災証明書・災害ごみ・住まい・支援金・減免を、期限が近いものから確認</em></span><i>案内を見る →</i></a><a class="municipality-feature" href="uto-waste.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h16v13H4zM8 7V4h8v3M9 11v5m6-5v5"/></svg></span><span><small>宇土市｜暮らしの重要情報</small><b>災害ごみの持ち込み案内</b><em>ごみの種類から持込先を探す・仮置場と入場券配布場所の地図を見る</em></span><i>案内を見る →</i></a></div>`:"";

    const quickSelectOptions = orderedMunicipalities.map(m=>{
      const cnt=(updatesData?.municipalities?.find(u=>u.name===m.name)?.updates?.length)||0;
      return `<option value="${m.name}" ${m.name===selectedMunicipality?'selected':''}>${m.name}（発表${cnt}件）</option>`;
    }).join('');

    $("#municipalityDetail").innerHTML=`
      <header class="${didSwitch?'just-switched':''}">
        <div class="municipality-detail-main-header">
          <div class="municipality-detail-badge-row">
            <span class="municipality-detail-kicker">自治体別 総合ダッシュボード</span>
            <span class="municipality-detail-active-pill">● 表示中</span>
          </div>
          <div class="municipality-detail-title-group">
            <h2>${esc(selectedMunicipality)}</h2>
            <div class="municipality-quick-switcher">
              <label for="quickMuniSelect">自治体を変更：</label>
              <select id="quickMuniSelect" class="municipality-quick-select" aria-label="表示する自治体を変更">
                ${quickSelectOptions}
              </select>
              <button type="button" class="btn-back-to-picker" id="btnBackToPicker">市町村一覧 ↑</button>
            </div>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px;font-size:13px;color:#d6e9e4;">
            <span>📢 公式発表 ${allUpdates.length}件${latestUpdate?`（最新: ${dateLabel(latestUpdate.date)}）`:''}</span>
            <span>📝 火の国会議の記録 ${events.length}件${latestMeetingDate?`（最新言及: ${dateLabel(latestMeetingDate)}）`:''}</span>
          </div>
        </div>
        <div class="municipality-detail-header-actions" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <a href="${municipality.url}" target="_blank" rel="noopener">${esc(selectedMunicipality)}公式サイト ↗</a>
          <a href="reconstruction.html?municipality=${municipalityId}" style="display:inline-flex;align-items:center;min-height:52px;padding:11px 16px;border:2px solid #7fb0a6;border-radius:8px;background:#fff;color:#0d665b;font-size:15px;font-weight:900;text-decoration:none;">暮らしの再建ナビ →</a>
        </div>
      </header>

      <aside class="municipality-reconstruction-entry">
        <div>
          <b>暮らしの再建</b>
          <p>住まい、お金、手続き、健康、家族、仕事など、被災後の困りごとから必要な情報を整理できます。</p>
        </div>
        <a href="reconstruction.html?municipality=${municipalityId}">${esc(selectedMunicipality)}の情報を引き継いで確認する →</a>
      </aside>

      ${featured}

      <div class="municipality-tabs-container">
        <nav class="municipality-tab-nav" role="tablist" aria-label="${esc(selectedMunicipality)}の情報切り替え">
          <button type="button" role="tab" class="municipality-tab-btn" id="tabUpdates" data-tab="updates" aria-controls="panelUpdates" aria-selected="${currentTab==='updates'}">
            <span class="tab-icon" aria-hidden="true">📢</span>
            <span>自治体公式発表</span>
            <span class="tab-count">${allUpdates.length}件</span>
            ${hasRecentUpdate?'<span class="tab-badge">本日更新あり</span>':''}
          </button>
          <button type="button" role="tab" class="municipality-tab-btn" id="tabHq" data-tab="hq" aria-controls="panelHq" aria-selected="${currentTab==='hq'}">
            <span class="tab-icon" aria-hidden="true">📊</span>
            <span>被害・避難の状況</span>
            <span class="tab-count">県本部公表</span>
          </button>
          <button type="button" role="tab" class="municipality-tab-btn" id="tabRecords" data-tab="records" aria-controls="panelRecords" aria-selected="${currentTab==='records'}">
            <span class="tab-icon" aria-hidden="true">📝</span>
            <span>支援・会議の記録</span>
            <span class="tab-count">${events.length}件</span>
          </button>
        </nav>

        <!-- タブ1: 自治体公式発表 -->
        <section class="municipality-tab-panel" id="panelUpdates" role="tabpanel" aria-labelledby="tabUpdates" ${currentTab!=='updates'?'hidden':''}>
          <div class="dashboard-feed-controls">
            <div class="dashboard-feed-search">
              <label>
                <span>キーワード検索</span>
                <input id="dashboardFeedKeyword" type="search" placeholder="例：給水、避難所、罹災証明、災害ごみ、相談窓口" value="${esc(feedKeyword)}">
              </label>
            </div>
            <div class="dashboard-feed-categories" id="dashboardFeedCategories"></div>
            <div class="dashboard-feed-meta">
              <span><b>${esc(selectedMunicipality)}</b>の公式サイト発信（最新〜発災日）</span>
              <span id="dashboardFeedCount"></span>
            </div>
          </div>
          <div id="dashboardFeedTimeline" class="dashboard-feed-timeline"></div>
          <div class="dashboard-feed-footer-note">
            <b>公式発信の確認について</b>
            <p>各市町村公式サイト上で公開が確認できた記事への直通リンクです。緊急情報や受付日時の詳細は各記事の一次情報をご確認ください。また、公式LINEや防災行政無線のみで発信される緊急情報もあります。<a href="alert-channels.html">お住まいの市町村のお知らせの受け取り方を確認する →</a></p>
          </div>
        </section>

        <!-- タブ2: 被害・避難の状況（県本部会議） -->
        <section class="municipality-tab-panel" id="panelHq" role="tabpanel" aria-labelledby="tabHq" ${currentTab!=='hq'?'hidden':''}>
          <div class="hq-panel" id="hqPanel"></div>
        </section>

        <!-- タブ3: 支援・会議の記録（火の国会議） -->
        <section class="municipality-tab-panel" id="panelRecords" role="tabpanel" aria-labelledby="tabRecords" ${currentTab!=='records'?'hidden':''}>
          <div class="municipality-scope">
            <b>掲載範囲</b>
            <p>下の一覧は支援関係者会議（火の国会議）の議事録で自治体名が明記された活動記録です（最新の公式発表や支援窓口は「自治体公式発表」タブや暮らしの再建ナビからご確認ください）。上の被害状況は県災害対策本部会議の資料によるもので、出所が異なります。</p>
          </div>
          ${specific.length?`<div class="municipal-category-summary">${[...new Set(specific.map(e=>e.category))].map(c=>`<span>${c}<b>${specific.filter(e=>e.category===c).length}</b></span>`).join('')}</div>`:`<div class="municipality-empty"><b>個別情報は確認できていません</b><p>災害救助法の適用は確認されています。公式サイトで最新情報をご確認ください。</p></div>`}
          <div class="municipal-events">
            ${events.map(e=>`<article><div class="event-meta"><time>${dateLabel(e.date)}</time><span>${e.category}</span></div><h4>${esc(e.title)}</h4><p>${esc(e.detail)}</p><a href="${encodeURI(`${e.pdf}#page=${e.page}`)}" target="_blank" rel="noopener">第${e.meeting}回議事録 p.${e.page} ↗</a></article>`).join('')}
          </div>
        </section>
      </div>
    `;

    document.querySelector("#municipalityDetail>header")?.insertAdjacentHTML("afterend",municipalityHub(selectedMunicipality,municipalityId,municipality.url));
    if(selectedMunicipality==="氷川町")document.querySelector(".municipality-reconstruction-entry")?.insertAdjacentHTML("afterend",`<div class="municipality-feature-list"><a class="municipality-feature municipality-feature-official" href="https://hikawa-shien-torisetsu.jp/" target="_blank" rel="noopener"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></span><span><small>氷川町 公式サービス</small><b>被災者支援のトリセツ ↗</b><em>申請期限つき支援制度検索・相談窓口</em></span><i>開く ↗</i></a><a class="municipality-feature" href="hikawa-support.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/></svg></span><span><small>氷川町｜被災された方へ</small><b>支援制度一覧</b><em>証明書・住まい・支援金・毎日の生活を目的から確認</em></span><i>案内を見る →</i></a></div>`);
    if(selectedMunicipality==="宇城市")document.querySelector(".municipality-reconstruction-entry")?.insertAdjacentHTML("afterend",`<div class="municipality-feature-list"><a class="municipality-feature municipality-feature-official" href="https://labs-dr.bosai.go.jp/uki/shien-navi" target="_blank" rel="noopener"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></span><span><small>宇城市 公式サービス（防災科研連携）</small><b>うき支援ナビ ↗</b><em>困りごと・判定・キーワードから支援検索（サポートダイヤル 0964-27-8002）</em></span><i>開く ↗</i></a><a class="municipality-feature" href="uki-support.html"><span class="municipality-feature-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/></svg></span><span><small>宇城市｜被災された方へ</small><b>被災者支援制度ガイド</b><em>36の制度を、証明・住まい・お金・健康・片づけ・減免から確認</em></span><i>案内を見る →</i></a></div>`);

    // 県公式データ描画
    window.renderHqPanel?.(selectedMunicipality);

    // 公式発表フィード描画ロジック
    const renderFeedTimeline=()=>{
      const kw=feedKeyword.trim().toLowerCase();
      const filtered=allUpdates.filter(u=>{
        const matchCat=(feedCategory==="すべて"||u.category===feedCategory);
        const matchKw=(!kw||u.title.toLowerCase().includes(kw)||(u.category&&u.category.toLowerCase().includes(kw)));
        return matchCat&&matchKw;
      });

      const countEl=$("#dashboardFeedCount");
      if(countEl)countEl.textContent=`${filtered.length}件 / 全${allUpdates.length}件`;

      const timelineEl=$("#dashboardFeedTimeline");
      if(!timelineEl)return;

      if(!filtered.length){
        timelineEl.innerHTML=`<div class="dashboard-empty"><p>条件に該当する記事が見つかりませんでした。「すべて」を選ぶか別のキーワードをお試しください。</p></div>`;
        return;
      }

      // 日付ごとにグループ化
      const groups={};
      filtered.forEach(u=>{
        if(!groups[u.date])groups[u.date]=[];
        groups[u.date].push(u);
      });

      const catClasses={"避難・安全":"category-safety","ライフライン":"category-lifeline","住まい・証明":"category-housing","ごみ・生活":"category-living","交通":"category-transport","施設・学校":"category-facility","支援・制度":"category-support","その他":"category-other"};

      timelineEl.innerHTML=Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(date=>`
        <div class="dashboard-day-group">
          <header class="dashboard-day-header">
            <time>${dateLabel(date)}</time>
            <span>${groups[date].length}件の発信</span>
          </header>
          <div class="dashboard-article-list">
            ${groups[date].map(item=>`
              <a class="dashboard-article-card" href="${esc(item.url)}" target="_blank" rel="noopener">
                <div class="dashboard-article-header">
                  <span class="dashboard-category-badge ${catClasses[item.category]||'category-other'}">${esc(item.category)}</span>
                  ${item.time?`<time>${esc(item.time)}</time>`:''}
                </div>
                <h4 class="dashboard-article-title">${esc(item.title)}</h4>
                <span class="dashboard-article-link">公式発表の原文を開く ↗</span>
              </a>
            `).join('')}
          </div>
        </div>
      `).join('');
    };

    const renderFeedCategories=()=>{
      const catCounts={"すべて":allUpdates.length};
      allUpdates.forEach(u=>{catCounts[u.category]=(catCounts[u.category]||0)+1});
      const catList=["すべて","住まい・証明","支援・制度","ごみ・生活","ライフライン","避難・安全","施設・学校","その他"];

      const container=$("#dashboardFeedCategories");
      if(!container)return;
      container.innerHTML=catList.filter(c=>c==="すべて"||catCounts[c]).map(c=>`
        <button type="button" class="${feedCategory===c?'active':''}" data-category="${esc(c)}">
          <span>${esc(c)}</span>
          <b>${catCounts[c]||0}</b>
        </button>
      `).join('');

      container.querySelectorAll("button").forEach(btn=>{
        btn.onclick=()=>{
          feedCategory=btn.dataset.category;
          renderFeedCategories();
          renderFeedTimeline();
        };
      });
    };

    renderFeedCategories();
    renderFeedTimeline();

    const kwInput=$("#dashboardFeedKeyword");
    if(kwInput){
      kwInput.oninput=()=>{
        feedKeyword=kwInput.value;
        renderFeedTimeline();
      };
    }

    // タブ切り替え処理
    const switchTab=(tabKey)=>{
      currentTab=tabKey;
      history.replaceState(null,'',`?name=${encodeURIComponent(selectedMunicipality)}&tab=${currentTab}`);
      $$(".municipality-tab-btn").forEach(btn=>{
        const isSel=btn.dataset.tab===tabKey;
        btn.setAttribute("aria-selected",isSel);
      });
      $$(".municipality-tab-panel").forEach(p=>{
        const isTarget=p.id===`panel${tabKey.charAt(0).toUpperCase()+tabKey.slice(1)}`;
        if(isTarget) p.removeAttribute("hidden");
        else p.setAttribute("hidden","");
      });
      if(tabKey==="hq") window.renderHqPanel?.(selectedMunicipality);
    };

    $$(".municipality-tab-btn").forEach(btn=>{
      btn.onclick=()=>switchTab(btn.dataset.tab);
    });

    // ハブ内のタブ切り替えアンカー
    $$("[data-tab-target]").forEach(a=>{
      a.onclick=(e)=>{
        e.preventDefault();
        const t=a.dataset.tabTarget;
        switchTab(t);
        document.querySelector(`#tab${t.charAt(0).toUpperCase()+t.slice(1)}`)?.scrollIntoView({behavior:"smooth",block:"start"});
      };
    });

    // クイックセレクター & 一覧へ戻るボタン
    $("#quickMuniSelect")?.addEventListener("change",(e)=>{
      selectedMunicipality=e.target.value;
      history.replaceState(null,'',`?name=${encodeURIComponent(selectedMunicipality)}&tab=${currentTab}`);
      renderPicker();
      renderDetail(true);
      scrollToDetail();
    });
    $("#btnBackToPicker")?.addEventListener("click", scrollToPicker);

    if(didSwitch){
      setTimeout(()=>{
        document.querySelector("#municipalityDetail>header")?.classList.remove("just-switched");
      }, 1200);
    }
  };

  const scrollToDetail=()=>{
    const detail=document.getElementById("municipalityDetail");
    if(!detail)return;
    const headerOffset=96;
    const elementPosition=detail.getBoundingClientRect().top;
    const offsetPosition=elementPosition+window.pageYOffset-headerOffset;
    window.scrollTo({
      top:Math.max(0,offsetPosition),
      behavior:"smooth"
    });
  };

  const scrollToPicker=()=>{
    const picker=document.querySelector(".municipality-picker");
    if(!picker)return;
    const headerOffset=88;
    const elementPosition=picker.getBoundingClientRect().top;
    const offsetPosition=elementPosition+window.pageYOffset-headerOffset;
    window.scrollTo({
      top:Math.max(0,offsetPosition),
      behavior:"smooth"
    });
  };

  const renderPicker=()=>{
    const q=$("#municipalityDashboardSearch").value.trim(),matches=orderedMunicipalities.filter(m=>m.name.includes(q));
    $("#municipalityPickerList").innerHTML=matches.map(m=>`<button type="button" aria-pressed="${m.name===selectedMunicipality}" class="${m.name===selectedMunicipality?'active':''}" data-name="${m.name}"><span>${m.name}</span><b>${municipalEvents.filter(e=>e.areas.includes(m.name)).length}件</b></button>`).join('');

    const updatesData=window.MUNICIPALITY_UPDATES;
    const mData=updatesData?.municipalities?.find(m=>m.name===selectedMunicipality);
    const mUpdatesCount=mData?.updates?.length||0;
    const mEventsCount=municipalEvents.filter(e=>e.areas.includes(selectedMunicipality)).length;

    const statusEl=$("#municipalityCurrentStatus");
    if(statusEl){
      statusEl.innerHTML=`
        <div class="status-indicator">
          <div class="status-indicator-badge">選択中</div>
          <div class="status-indicator-body">
            <div class="status-indicator-title">
              <strong class="status-indicator-name">${esc(selectedMunicipality)}</strong>
              <span class="status-indicator-meta">📢 公式発表 ${mUpdatesCount}件 ｜ 📝 火の国会議 ${mEventsCount}件</span>
            </div>
            <p class="status-indicator-hint">選んだ自治体のダッシュボードへスクロールして確認できます</p>
          </div>
          <button type="button" class="status-indicator-jump-btn" id="statusJumpBtn">
            <span>ダッシュボードを見る</span>
            <span class="status-jump-arrow" aria-hidden="true">↓</span>
          </button>
        </div>
      `;
      $("#statusJumpBtn")?.addEventListener("click", scrollToDetail);
    }

    const footerEl=$("#municipalityPickerFooter");
    if(footerEl){
      footerEl.innerHTML=`
        <div class="picker-footer-card">
          <div class="picker-footer-text">
            <span>表示中の自治体：</span>
            <b>${esc(selectedMunicipality)}</b>
            <small>（公式発表 ${mUpdatesCount}件 ／ 会議記録 ${mEventsCount}件）</small>
          </div>
          <button type="button" class="picker-footer-btn" id="pickerFooterJumpBtn">
            【${esc(selectedMunicipality)}】のダッシュボードへ移動 ↓
          </button>
        </div>
      `;
      $("#pickerFooterJumpBtn")?.addEventListener("click", scrollToDetail);
    }

    $$('#municipalityPickerList button').forEach(b=>b.onclick=()=>{
      selectedMunicipality=b.dataset.name;
      history.replaceState(null,'',`?name=${encodeURIComponent(selectedMunicipality)}&tab=${currentTab}`);
      renderPicker();
      renderDetail(true);
      scrollToDetail();
    });
  };

  $("#municipalityDashboardSearch").addEventListener("input",renderPicker);
  renderPicker();
  renderDetail();
}

if($("#supportDetail")){
  let selectedSupport=new URLSearchParams(location.search).get("category")||supportCategories[0].key;
  if(!supportCategories.some(c=>c.key===selectedSupport))selectedSupport=supportCategories[0].key;
  const renderSupportDetail=()=>{const category=supportCategories.find(c=>c.key===selectedSupport),events=supportEvents.filter(e=>e.category===selectedSupport).sort((a,b)=>b.date.localeCompare(a.date));$("#supportDetail").innerHTML=`<header><p>支援分野別情報</p><h2>${category.label}</h2><span>${category.description} ｜ 会議記録 ${events.length}件</span></header><div class="support-scope"><b>掲載基準</b><p>保存済み議事録に明記された活動・ニーズのみ。件数や人数は会議報告時点で、支援全体を網羅するものではありません。</p></div><div class="support-events">${events.map(e=>`<article><div class="event-meta"><time>${dateLabel(e.date)}</time>${e.areas.length?`<span>${e.areas.join("・")}</span>`:""}</div><h3>${e.title}</h3><p>${e.detail}</p><a href="${encodeURI(`${e.pdf}#page=${e.page}`)}" target="_blank" rel="noopener">第${e.meeting}回議事録 p.${e.page} ↗</a></article>`).join("")}</div>`};
  const renderSupportPicker=()=>{$("#supportCategoryList").innerHTML=supportCategories.map(c=>`<button type="button" aria-pressed="${c.key===selectedSupport}" class="${c.key===selectedSupport?"active":""}" data-key="${c.key}"><span>${c.label}</span><b>${supportEvents.filter(e=>e.category===c.key).length}件</b><small>${c.description}</small></button>`).join("");$$("#supportCategoryList button").forEach(b=>b.onclick=()=>{selectedSupport=b.dataset.key;history.replaceState(null,"",`?category=${selectedSupport}`);renderSupportPicker();renderSupportDetail()})};
  renderSupportPicker();renderSupportDetail();
}

}catch(err){ showDataError(err); }
