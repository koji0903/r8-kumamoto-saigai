# 公開前チェックリスト（RELEASE_CHECKLIST）

変更を反映・公開する前に、以下の項目をすべて確認してください。

## 1. 内容・正確性チェック（P0）

- [ ] 制度名・対象者・金額・補助率・上限・貸付/給付の区別が一次情報と一致している
- [ ] 受付終了した制度・特例が「受付中」に見える表記が残っていない
- [ ] 申請期限・工事完了期限・和暦/西暦併記に誤りがない
- [ ] PDFリンクの版・基準日・`#page=N` の該当ページが最新原本と一致している
- [ ] 地域限定ページが県内共通の制度と誤認されない表記になっている
- [ ] 確認できていない事項を推測で補完せず、要確認として明示している

## 2. 構成・導線・アクセシビリティチェック（P1）

- [ ] 公開URLおよび既存のページ内アンカーを無断で変更・削除していない
- [ ] 新規・改名ページを `sitemap.html`、`org-site.js`、`config/pages.json` に反映した
- [ ] 重複ID・空の見出し・alt欠落がない
- [ ] スマートフォン幅（320px〜430px）で横スクロールや文字の重なりがない（`npm run audit:mobile` で全ページ×7幅を点検できる）
- [ ] トップページ・共通メニュー・困りごとの入口を変えた場合、利用者像ごとに目的ページへ到達できる（`npm run audit:scenarios`）
- [ ] 受付状況が色だけでなく文字でも表示されている

## 3. 自動検査コマンド（すべて成功必須）

```bash
node tools/build-seo.mjs
node tools/build-seo.mjs --check
node scripts/test-ogp.mjs
node tools/build-home-topics.mjs --check
node scripts/test-home-topics.mjs
node scripts/test-internal-links.mjs
node scripts/test-site-navigation.mjs
node scripts/test-guide-freshness-consistency.mjs
npm run preflight
```

- [ ] 実行できなかった検査を成功扱いにしていない
- [ ] `npm run preflight` が更新した生成物を差分に含めた
