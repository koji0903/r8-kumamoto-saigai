// 公式ページ監視の判定（通信しない部分）。scripts/monitor-guide-official-sources.mjs が使い、scripts/test-monitor-signals.mjs が検査する。

const WIDE = "0-9０-９";

/** 更新日・掲載日・時刻だけの行か。制度の期限（曜日や「まで」が付く日付）は対象にしない */
export const isDateOnlyNoise = (line) => {
  const text = line.trim();
  const date = `(?:20[${WIDE}]{2}年|令和[${WIDE}元]+年)[${WIDE}]{1,2}月[${WIDE}]{1,2}日`;
  const time = `[${WIDE}]{1,2}[:：時][${WIDE}]{2}分?`;
  return new RegExp(`^(?:20[${WIDE}]{2}年)[${WIDE}]{1,2}月[${WIDE}]{1,2}日(?:\\s*${time})?\\s*(?:更新|掲載|公開)?$`).test(text)
    || new RegExp(`^(?:最終)?(?:更新|掲載|公開|印刷)(?:日時?|時刻)?[：:\\s]*(?:${date})?(?:\\s*${time})?\\s*(?:更新)?$`).test(text)
    || new RegExp(`^${time}$`).test(text);
};

/** 前回と今回の重要行を比べる。更新日や時刻だけの変化は「変化なし」とする */
export const diffKeyLines = (previous = [], current = []) => {
  const before = previous.filter((line) => !isDateOnlyNoise(line));
  const after = current.filter((line) => !isDateOnlyNoise(line));
  const beforeSet = new Set(before);
  const afterSet = new Set(after);
  return { added: after.filter((line) => !beforeSet.has(line)), removed: before.filter((line) => !afterSet.has(line)) };
};

/** 取得結果の分類。404・410だけを「ページがなくなった」とし、403・429・5xx・通信不能は判定不能のままにする */
export const classifyStatus = (status) => (status === 404 || status === 410 ? "gone" : "unavailable");

/** 確認待ちの一覧を、資料（sourceId）ごとに1件へまとめる */
export const groupReviewQueue = (items) => {
  const riskOrder = { high: 0, medium: 1, low: 2 };
  const groups = new Map();
  for (const event of items) {
    const group = groups.get(event.sourceId) ?? {
      sourceId: event.sourceId, sourceTitle: event.sourceTitle, sourceUrl: event.currentUrl || event.sourceUrl,
      risk: event.risk, operationalStatus: event.operationalStatus, eventCount: 0,
      firstDetectedAt: event.detectedAt, latestDetectedAt: event.detectedAt,
      claimTypes: new Set(), programIds: new Set(), municipalityIds: new Set(), lastVerifiedAt: null,
    };
    group.eventCount += 1;
    if ((riskOrder[event.risk] ?? 9) < (riskOrder[group.risk] ?? 9)) group.risk = event.risk;
    if (event.operationalStatus === "ACTION_REQUIRED") group.operationalStatus = "ACTION_REQUIRED";
    if (event.detectedAt < group.firstDetectedAt) group.firstDetectedAt = event.detectedAt;
    if (event.detectedAt >= group.latestDetectedAt) { group.latestDetectedAt = event.detectedAt; group.sourceUrl = event.currentUrl || event.sourceUrl; }
    for (const id of event.claimTypes || []) group.claimTypes.add(id);
    for (const id of event.relatedProgramIds || []) group.programIds.add(id);
    for (const id of event.municipalityIds || []) group.municipalityIds.add(id);
    for (const entity of event.relatedEntities || []) if (entity.lastVerifiedAt && entity.lastVerifiedAt > (group.lastVerifiedAt || "")) group.lastVerifiedAt = entity.lastVerifiedAt;
    groups.set(event.sourceId, group);
  }
  return [...groups.values()]
    .map((group) => ({ ...group, claimTypes: [...group.claimTypes], programIds: [...group.programIds], municipalityIds: [...group.municipalityIds] }))
    .sort((a, b) => (riskOrder[a.risk] ?? 9) - (riskOrder[b.risk] ?? 9) || b.latestDetectedAt.localeCompare(a.latestDetectedAt));
};

export const renderReviewQueue = (queue) => {
  const groups = groupReviewQueue(queue.items);
  const rows = groups.map((g) => `| ${g.risk} | ${g.operationalStatus} | [${g.sourceTitle}](${g.sourceUrl}) | ${g.eventCount}回 | ${g.latestDetectedAt} | ${g.firstDetectedAt} | ${g.lastVerifiedAt || "未記録"} | ${g.claimTypes.join(" / ") || "-"} | ${g.programIds.join("<br>") || "-"} | ${g.municipalityIds.join("<br>") || "広域・未特定"} |`);
  return `# 公式情報変更レビューキュー

生成日時: ${queue.generatedAt}

- 確認待ちの資料: ${groups.length}件（同じ資料の変化を1件にまとめています）
- 変化を検知した回数: ${queue.summary.unresolved}回（うち ACTION_REQUIRED ${queue.summary.actionRequired}回）
- needs_review対象: ${queue.summary.needsReviewEntities}件

> 上から高リスク順です。変更内容を一次資料で確認し、人によるレビュー・承認後にのみ verified へ戻してください。1回ごとの記録は \`reports/reconstruction-source-review-queue.json\` の \`items\` にあります。

| リスク | 状態 | 資料 | 検知回数 | 最新の検知 | 最初の検知 | 最終確認 | claimType | program | 自治体 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows.length ? rows.join("\n") : "| - | OK | 未解決変更なし | - | - | - | - | - | - | - |"}
`;
};
