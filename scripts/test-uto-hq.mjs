import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';
const context={window:{}};
vm.runInNewContext(fs.readFileSync('data/generated/municipality-hq-data.js','utf8'),context);
const city=context.window.MUNICIPALITY_HQ.municipalities.find(m=>m.key==='uto');
assert.ok(city,'宇土市の会議データが必要');
const numbers=Array.from(city.meetings,m=>m.meeting);
for(let n=6;n<=37;n++) assert.ok(numbers.includes(n),`第${n}回が欠落`);
assert.equal(new Set(numbers).size,numbers.length);
for(const meeting of city.meetings){
  const saved=JSON.parse(fs.readFileSync(`sources/official/municipality-hq-text/uto-${String(meeting.meeting).padStart(3,'0')}.json`));
  assert.equal(meeting.sections.length,saved.pages.length,'全ページを公開データに保持');
  assert.equal(meeting.pages,saved.pages.length);
  assert.equal(meeting.documents[0].url,saved.url);
  saved.pages.forEach((page,i)=>{assert.ok(page.text.trim());assert.equal(meeting.sections[i].text,page.text);assert.equal(meeting.sections[i].page,i+1);});
}
for(const summary of city.editorial.meetings){
  const record=city.meetings.find(m=>m.meeting===summary.meeting);
  assert.ok(record && summary.page>=1 && summary.page<=record.pages);
  assert.ok(summary.title && summary.summary);
}
assert.equal(city.editorial.meetings.length,37);
// 公式資料の公開直後は編集要約が後から追いつく。未要約回を明示できていれば
// 公式資料の取得・公開を止めない（第43回追加時の定期更新停止を再発させない）。
const summarized=new Set(city.editorial.meetings.map(s=>s.meeting));
const pending=numbers.filter(number=>!summarized.has(number));
assert.ok(city.editorial.reviewedThrough<=Math.max(...numbers),'編集要約の確認回が公開回を超えています');
assert.ok(summarized.has(city.editorial.reviewedThrough),'確認済み最終回の要約がありません');
assert.equal(city.editorial.publishedThrough,Math.max(...numbers));
assert.deepEqual(Array.from(city.editorial.pendingMeetings),pending,'未要約回の一覧が公開資料と一致しません');
assert.equal(city.editorial.status,pending.length?'pending':'current');
const m=n=>city.meetings.find(m=>m.meeting===n);
assert.equal(m(30).date,'2026-08-28');
assert.equal(m(33).time,'16:00');
assert.equal(m(32).time,null);
assert.equal(m(32).writtenReport,true);
assert.equal(m(6).figures.evacuees,undefined,'未掲載値を補完しない');
assert.equal(m(7).figures.evacuees,652);
assert.equal(m(19).figures.evacuees,77);
assert.equal(m(20).figures.evacuees,87);
assert.equal(m(33).figures.evacuees,85);
assert.equal(m(33).figures.households,48);
assert.equal(m(27).figures.utoHomesTotal,6193,'未来日の0を採らない');
assert.equal(m(33).figures.utoHomesTotal,7480);
assert.equal(m(33).figures.utoHomesUnclassified,3807);
// 第34回（9月8日・書面報告 簡易版）と第35回（9月11日14:30）。値はPDFの避難者一覧10時列・被害表の会議当日列で確認済み
assert.equal(m(34).date,'2026-09-08');
assert.equal(m(34).writtenReport,true);
assert.equal(m(34).time,null);
assert.equal(m(34).figures.evacuees,81);
assert.equal(m(34).figures.households,46);
assert.equal(m(34).figures.utoHomesTotal,7605);
assert.equal(m(35).date,'2026-09-11');
assert.equal(m(35).time,'14:30');
assert.equal(m(35).writtenReport,false);
assert.equal(m(35).figures.evacuees,79);
assert.equal(m(35).figures.households,45);
assert.equal(m(35).figures.utoHomesFull,28);
assert.equal(m(35).figures.utoHomesUnclassified,3535);
assert.equal(m(35).figures.utoHomesTotal,7805);
// 第36回（9月15日・書面報告）と第37回（9月18日16:00）。
assert.equal(m(36).date,'2026-09-15');
assert.equal(m(36).writtenReport,true);
assert.equal(m(36).time,null);
assert.equal(m(36).figures.evacuees,77);
assert.equal(m(36).figures.households,44);
assert.equal(m(36).figures.utoHomesFull,33);
assert.equal(m(36).figures.utoHomesUnclassified,1232);
assert.equal(m(36).figures.utoHomesTotal,6669);
assert.equal(m(37).date,'2026-09-18');
assert.equal(m(37).time,'16:00');
assert.equal(m(37).writtenReport,false);
assert.equal(m(37).figures.evacuees,77);
assert.equal(m(37).figures.households,44);
assert.equal(m(37).figures.utoHomesFull,34);
assert.equal(m(37).figures.utoHomesUnclassified,646);
assert.equal(m(37).figures.utoHomesTotal,6820);
// 第38回（9月25日10:00）と第39回（9月29日・書面報告）。
assert.equal(m(38).date,'2026-09-25');
assert.equal(m(38).time,'10:00');
assert.equal(m(38).writtenReport,false);
assert.equal(m(38).figures.evacuees,72);
assert.equal(m(38).figures.households,42);
assert.equal(m(38).figures.utoHomesFull,39);
assert.equal(m(38).figures.utoHomesUnclassified,1);
assert.equal(m(38).figures.utoHomesTotal,6866);
assert.equal(m(39).date,'2026-09-29');
assert.equal(m(39).time,null);
assert.equal(m(39).writtenReport,true);
assert.equal(m(39).figures.evacuees,70);
assert.equal(m(39).figures.households,41);
assert.equal(m(39).figures.utoHomesFull,45);
assert.equal(m(39).figures.utoHomesUnclassified,33);
assert.equal(m(39).figures.utoHomesTotal,7001);
// 第40回（10月1日15:00）。
assert.equal(m(40).date,'2026-10-01');
assert.equal(m(40).time,'15:00');
assert.equal(m(40).writtenReport,false);
assert.equal(m(40).figures.evacuees,70);
assert.equal(m(40).figures.households,41);
assert.equal(m(40).figures.utoHomesFull,47);
assert.equal(m(40).figures.utoHomesUnclassified,32);
assert.equal(m(40).figures.utoHomesTotal,7062);
// 第41回（10月8日15:00）と第42回（10月15日15:00）。
assert.equal(m(41).date,'2026-10-08');
assert.equal(m(41).time,'15:00');
assert.equal(m(41).writtenReport,false);
assert.equal(m(41).figures.evacuees,69);
assert.equal(m(41).figures.households,40);
assert.equal(m(41).figures.utoHomesFull,53);
assert.equal(m(41).figures.utoHomesUnclassified,40);
assert.equal(m(41).figures.utoHomesTotal,7244);
assert.equal(m(42).date,'2026-10-15');
assert.equal(m(42).time,'15:00');
assert.equal(m(42).writtenReport,false);
assert.equal(m(42).figures.evacuees,68);
assert.equal(m(42).figures.households,39);
assert.equal(m(42).figures.utoHomesFull,65);
assert.equal(m(42).figures.utoHomesUnclassified,29);
assert.equal(m(42).figures.utoHomesTotal,7381);
// 区分の合計が計と一致すること（今後追加される回も含め、抽出の列ずれを検出する）
for(const record of city.meetings.filter(record=>record.damageSourcePage)){
  const f=record.figures;
  assert.equal(f.utoHomesFull+f.utoHomesLargeHalf+f.utoHomesHalf+f.utoHomesPartial+f.utoHomesUnclassified,f.utoHomesTotal,`第${record.meeting}回の住家被害の内訳と計が合いません`);
}
// ページの説明文が古い回で止まっていないこと
const page=fs.readFileSync('hq-uto.html','utf8');
assert.ok(!page.includes('この節の内容は第35回まで'),'「次の支援につなぐ動き」が第35回のままです');
assert.ok(page.includes('この節の内容は第40回まで'),'「次の支援につなぐ動き」を最新回まで確認した表示がありません');
assert.ok(page.includes('1次調査済は4,409件'),'1次調査済件数（4,409件）が反映されていません');
assert.ok(page.includes('申請1,115件に対し408件が調査済'),'2次調査の申請1,115件・調査済408件が反映されていません');
assert.ok(!page.includes('2次調査申込は一部損壊を中心に3,898件'),'2次調査の件数誤りが残っています');
assert.ok(!fs.readFileSync('assets/js/municipalities/uto-hq.js','utf8').includes("'08/22〜09/04'"),'最後の期間の終わりが固定のままです');
assert.ok(fs.readFileSync('app.js','utf8').includes('href="hq-uto.html"'));
const pyCmd = process.platform === 'win32'
  ? (spawnSync('where.exe', ['python3']).status === 0 ? 'python3' : (spawnSync('where.exe', ['python']).status === 0 ? 'python' : 'py'))
  : 'python3';
const pyCheck = spawnSync(pyCmd, ['--version']);
if (pyCheck.error || pyCheck.status !== 0) {
  console.warn('警告: Pythonが未検出のため、uto_hqのパーサー単体テストをスキップしました');
} else {
  const result=spawnSync(pyCmd,['-c',`
import sys,json,runpy
from pathlib import Path
sys.path.insert(0,'tools')
from uto_hq import cover_date,shelter_figures,damage_figures
editorial_with_status=runpy.run_path('tools/build-municipality-hq.py')['editorial_with_status']
for path in sorted(Path('sources/official/municipality-hq-text').glob('uto-*.json')):
    saved=json.loads(path.read_text())
    when=cover_date(saved['pages'][0]['text'],saved['meeting'])
    shelter_figures(saved['pages'][1]['text'])
    damage_figures(saved['pages'],when['date'])
try:
    shelter_figures('避難者数一覧\\n壊れた表\\n福祉センター')
except ValueError:
    pass
else:
    raise AssertionError('不明な表構造は拒否する')
future=editorial_with_status({'reviewedThrough':42,'meetings':[{'meeting':42}]},[{'meeting':42},{'meeting':43}])
assert future['publishedThrough']==43
assert future['pendingMeetings']==[43]
assert future['status']=='pending'
`],{encoding:'utf8',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}});
  assert.equal(result.status,0,result.stderr || result.error?.message || 'Python execution failed');
}
console.log(`宇土市: 全${city.meetings.length}資料（第${numbers[0]}〜${Math.max(...numbers)}回）・全ページ保持・表紙日時・書面報告・避難者数・被害当日列・要約は第${city.editorial.reviewedThrough}回まで・未要約${pending.length}回・出典の検査 OK`);
