import assert from "node:assert/strict";
import fs from "node:fs";
import { build, classify, categories, canonical } from "./build-municipality-reconstruction-nav.mjs";
import { validateNav } from "./validate-municipality-official-nav.mjs";
const source=JSON.parse(fs.readFileSync("sources/official/municipalities/municipality-updates.json","utf8"));
const master=JSON.parse(fs.readFileSync("data/reconstruction/municipalities.json","utf8"));
const result=build(source,master);
result.validation.inputCount=source.municipalities.reduce((n,m)=>n+(m.updates||[]).length,0);
assert.equal(validateNav(result,master,{inputCount:result.validation.inputCount}).ok,true,"通常生成validation");
assert.equal(result.municipalities.length,21,"21市町村が必要");
assert.deepEqual(result.categories,categories);
assert.deepEqual(Object.keys(result.categoryReport),categories,"8カテゴリの分類レポート");
for(const report of Object.values(result.categoryReport)) assert.equal(report.total,report.high+report.medium+report.low,"confidence集計");
for(const m of result.municipalities){assert.ok(m.municipalityId&&m.officialUrl);const seen=new Set();for(const u of m.updates){assert.ok(u.title===undefined&&u.originalTitle&&u.displayTitle);assert.equal(u.sourceType,"municipal_official");assert.equal(u.publisherGroup,"municipality");assert.ok(Array.isArray(u.serviceTags));assert.equal(u.status,"active");assert.ok(u.categories.length||u.serviceTags.includes("general_consultation"));assert.equal(seen.has(u.url),false);seen.add(u.url);assert.ok(new URL(u.url).hostname.endsWith(new URL(m.officialUrl).hostname));}}
const multi=classify({title:"り災証明書の交付手数料を無料",url:"https://example.jp/x",category:"住まい・証明"}).map(x=>x.category);
assert.ok(multi.includes("documents")&&multi.includes("money")&&multi.includes("home"),"複数分類");
const fixture={metadata:{retrievedAt:"2026-08-11T00:00:00Z"},municipalities:[{name:master[0].name,officialUrl:master[0].officialUrl,checkedAt:"2026-08-11T00:00:00Z",status:"partial",errors:["404 Not Found"],updates:[{title:"市税の減免",url:`${master[0].officialUrl}support`,date:"2026-08-11",category:"支援・制度"},{title:"重複",url:`${master[0].officialUrl}support`,date:null,category:"その他"},{title:"外部",url:"https://example.com/support",date:null,category:"支援・制度"},{title:"",url:`${master[0].officialUrl}untitled`,date:null,category:"支援・制度"}]}]};
const tested=build(fixture,master);assert.equal(tested.municipalities[0].updates.length,1,"重複・外部URL・空タイトルを除外");assert.ok(tested.validation.issues.some(x=>x.type==="non_official_url"));assert.ok(tested.validation.issues.some(x=>x.type==="duplicate_url"));assert.ok(tested.validation.issues.some(x=>x.type==="missing_title"));assert.deepEqual(tested.municipalities[0].retrievalIssues,["404 Not Found"],"一時失敗を保持");assert.equal(tested.municipalities.length,21,"未収集自治体もfallbackを保持");
const past=build({metadata:{},municipalities:[{name:master[0].name,updates:[{title:"平成28年熊本地震の支援金",url:`${master[0].officialUrl}old`,category:"支援・制度"}]}]},master);assert.equal(past.municipalities[0].updates.length,0,"過去災害を除外");assert.ok(past.validation.issues.some(x=>x.type==="past_disaster_excluded"));
assert.equal(canonical("http://example.jp/a/?utm_source=x&fbclid=y"),"https://example.jp/a","tracking・scheme・末尾スラッシュを正規化");
assert.ok(result.municipalities.flatMap(m=>m.updates).every(u=>Array.isArray(u.redirectHistory)&&u.originalUrl),"redirect履歴構造");
assert.ok(validateNav(build({metadata:{},municipalities:[]},master),master,{inputCount:0}).errors.some(e=>e.code==="EMPTY_INPUT"),"入力0件異常");
const noCategory=build({metadata:{},municipalities:[{name:master[0].name,updates:[{title:"定例のお知らせ",url:`${master[0].officialUrl}notice`,category:"その他"}]}]},master);assert.ok(validateNav(noCategory,master,{inputCount:1}).errors.some(e=>e.code==="ALL_CATEGORIES_EMPTY"),"全カテゴリ0件異常");
const partialValidation=validateNav(tested,master,{inputCount:1});assert.equal(partialValidation.ok,true,"一部自治体0件は正常");assert.ok(partialValidation.warnings.some(w=>w.code==="HTTP_404_CANDIDATE"),"404を削除候補warningにする");
const oneCategoryZero=structuredClone(result);oneCategoryZero.categoryReport.agriculture_fishery={total:0,high:0,medium:0,low:0};assert.equal(validateNav(oneCategoryZero,master,{inputCount:result.validation.inputCount}).ok,true,"1カテゴリ0件は正常");
assert.ok(!classify({title:"予約型乗合タクシー のりのり号の運行再開",url:"https://example.jp/"}).some(item=>item.category==="agriculture_fishery"),"交通情報の『のり』を海苔と誤分類しない");
const consultation=build({metadata:{},municipalities:[{name:master[0].name,updates:[{title:"令和8年熊本地震 被災者相談窓口",url:`${master[0].officialUrl}disaster-consultation`,category:"その他"},{title:"平時の市民相談",url:`${master[0].officialUrl}daily-consultation`,category:"その他"}]}]},master).municipalities[0].updates;assert.equal(consultation.length,1,"平時相談を災害総合相談に混ぜない");assert.deepEqual(consultation[0].serviceTags,["general_consultation"]);assert.equal(consultation[0].disasterRelevance,"direct");
const invalidMunicipality=structuredClone(result);invalidMunicipality.municipalities[0].municipalityId="municipality_unknown";assert.ok(validateNav(invalidMunicipality,master,{inputCount:1}).errors.some(e=>e.code==="UNKNOWN_MUNICIPALITY"));
const invalidCategory=structuredClone(result);invalidCategory.municipalities[0].updates[0].categories=["unknown"];assert.ok(validateNav(invalidCategory,master,{inputCount:1}).errors.some(e=>e.code==="INVALID_CATEGORY"));
const navHtml=fs.readFileSync("reconstruction-official.html","utf8"),navJs=fs.readFileSync("municipality-official-nav.js","utf8");assert.ok(categories.every(category=>navHtml.includes(`value="${category}"`)),"8カテゴリUI");assert.ok(navHtml.includes("<noscript>"),"JavaScript無効時fallback");assert.ok(navJs.includes("validCategories.includes(requestedCategory)"),"カテゴリparameter検証");assert.ok(navJs.includes("requestedRecord=municipalities.find"),"自治体parameter検証");assert.ok(navJs.includes("slice(0,5)"),"初期表示最大5件");assert.ok(navJs.includes('c.confidence!=="low"'),"low confidence非表示");
const misato = master.find(m => m.name === "美里町");
const httpsUrl = new URL("/soshiki/utsukushisatosose/3916.html?foo=bar#details", misato.officialUrl).href;
const httpUrl = httpsUrl.replace(/^https:/, "http:");
const misatoUpdate = { title: "令和8年熊本地震 セーフティネット保証4号", date: "2026-08-05", category: "支援・制度" };
const mixed = build({ municipalities: [{ name: misato.name, updates: [
  { ...misatoUpdate, url: httpUrl },
  { ...misatoUpdate, url: httpsUrl },
  { ...misatoUpdate, url: httpsUrl.replace(/^https:/, "ftp:") },
  { ...misatoUpdate, url: "http://example.com/support" }
] }] }, master);
const links = mixed.municipalities.find(m => m.municipalityId === misato.id).updates;
assert.equal(links.length, 1);
assert.equal(links[0].url, httpsUrl, "公開URLはHTTPSとし、クエリとアンカーを保持");
assert.equal(links[0].originalUrl, httpUrl, "収集時のURLを出典として保持");
assert.equal(validateNav(mixed, master, { inputCount: 4 }).ok, true);
links[0].url = httpUrl;
assert.ok(validateNav(mixed, master, { inputCount: 4 }).errors.some(error => error.code === "NON_HTTPS_URL" && error.url === httpUrl));
console.log("自治体公式情報ナビの分類・公式ドメイン・重複・取得失敗・fallbackを確認しました");
