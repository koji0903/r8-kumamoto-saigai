import { procedures } from '../tools/demolition-procedures.mjs';

const rules = {
  reservation: /事前予約|予約受付/,
  public: /公費|申請期間|受付期間|受付期限|申込受付|申請期限/,
  contract: /契約/, refund: /償還|自費/,
  publicDocs: /不足|同意書/, refundDocs: /不足|領収書|マニフェスト/,
  damage: /り災|罹災|2次調査/, loss: /被災証明/
};

function candidateDate(text) {
  const matches = [...text.matchAll(/(?:令和(\d+)年(?:\(\d{4}年\))?|(20\d\d)年)?(\d{1,2})月(\d{1,2})日/g)];
  const last = matches.at(-1);
  if (!last || /日(?:\([^)]*\))?(?:から|~|〜)/.test(last.input.slice(last.index)) && matches.length === 1) return null;
  const year = last[1] ? 2018 + Number(last[1]) : last[2];
  return [year, last[3].padStart(2,'0'), last[4].padStart(2,'0')].filter(Boolean).join('-');
}

export function reviewDemolition(data, results) {
  const review = [];
  const byUrl = new Map();
  for (const town of data.municipalities) {
    for (const p of procedures(town)) {
      if (!byUrl.has(p.url)) byUrl.set(p.url, new Set());
      byUrl.get(p.url).add(p.key);
    }
  }
  for (const town of data.municipalities) {
    for (const p of procedures(town)) {
      const result = results.get(p.url);
      const deadline = p.abolished ? '契約期限撤廃' : p.deadline || '公式窓口へ確認';
      const desk = [p.desk, p.method, ...p.phones.map(n => n.display)].join(' / ');
      const add = (field, before, after, evidence) => review.push({
        municipality:town.name, procedure:p.label, field, before, after, evidence,
        url:p.url, checked:p.checked, status:'要確認・掲載値を維持'
      });
      if (!result?.ok) {
        add('取得失敗', [deadline, desk].join(' / '), '判定不能', result?.reason || '未取得');
        continue;
      }
      let found = false;
      for (const line of new Set(result.keyLines)) {
        const text = line.normalize('NFKC').replace(/\s+/g,'');
        if (/受付場所|申請場所|受付窓口|予約方法|予約電話|受付会場|窓口変更/.test(text)
          && /役場|庁舎|会議室|センター|ロビー|電話|予約制|移転|変更/.test(text)
          && !text.includes(p.desk.normalize('NFKC').replace(/\s+/g,''))) {
          add('窓口・予約方法', desk, line, line);
        }
        // 同一ページに複数制度がある場合、無名の期間は他の手続きへ転用しない。
        const clause = text.split(/最終更新日|受付時間|。|※必要書類|受付場所/)[0];
        if (!rules[p.key].test(clause)) continue;
        if (p.key === 'public' && /予約受付/.test(clause)) continue;
        if (p.key === 'public' && byUrl.get(p.url).has('refund') && !/公費/.test(clause)
            && /自費|マニフェスト/.test(text)) continue;
        if (p.key === 'refund' && /契約|公費解体の受付期間/.test(text)) continue;
        if (p.key.endsWith('Docs') && !/提出/.test(clause)) continue;
        if (p.key === 'refundDocs' && !/自費|償還|マニフェスト|領収書/.test(clause)) continue;
        if (p.key === 'publicDocs' && /領収書/.test(clause)) continue;
        if (p.key === 'public' && /自費|償還|証明書/.test(text) && !/公費解体の申請期限/.test(text)) continue;
        if (!/期限|期間|延長|撤廃|まで|終了|申込受付/.test(text)) continue;
        const date = candidateDate(clause);
        if (!date && !/撤廃/.test(text)) continue;
        found = true;
        const candidate = /契約期限.*撤廃/.test(text) && p.key === 'contract' ? '契約期限撤廃' : date;
        if (candidate !== deadline && candidate !== deadline.slice(5) && candidate !== p.start) {
          add('期限', deadline, candidate || '原文を確認', line);
        }
        if (/いずれか遅い|ただし|以降も受付|例外/.test(text)) add('例外', p.exception || '未登録', line, line);
        if (/時.*まで|時.*終了/.test(text)) add('受付時刻', p.time || '時刻未登録', line, line);
      }
      if (!found) add('期限', deadline, '判別不能', '該当する期限を原文で確認してください');
    }
  }
  return review;
}
