# コンテンツ管理手順（CONTENT_MANAGEMENT）

## 1. 新規ページを追加する手順

1. ルート直下に公開HTMLを作成する。`<title>` と空でない `<meta name="description">` を必ず記述する。
2. OGP・Xカード・canonical・robots は手書きせず、`node tools/build-seo.mjs` で自動生成する。
3. 固有OGP画像が必要な場合は 1200×630px PNG を作成し、`tools/build-seo.mjs` の `specialImages` と `tools/build-ogp-images.py` に登録する。
4. `sitemap.html` に追記し、`org-site.js` のページ分類配列（`reconstructionPages` / `municipalityPages` / `supporterPages` / `activityPages` / `organizationPages`）と必要に応じて `guideSourceMeta` に登録する。
5. `sources/site-topics.json` に更新情報（日付・カテゴリ・バッジ・タイトル・URL・要約）を追記する。
6. 以下のコマンドを実行する。
   ```bash
   node scripts/audit-site-inventory.mjs
   node scripts/build-page-master.mjs
   npm run preflight
   ```

## 2. 支援制度情報を更新する手順

1. **一次情報の確認**: 自治体公式ページ・PDF、熊本県、国、社協等の原本を確認する。推測で補完しない。
2. **確認すべき項目**: 正式制度名・受付状況・対象者・被害認定区分・支給額／補助率／上限・貸付と給付の区別・申請期限・必要書類・事前相談要否・担当部署・電話番号・公式URL・PDFの版／基準日／該当ページ。
3. **受付状況の統一ラベル**（`config/reception-statuses.json`）:
   - `受付中` / `まもなく締切` / `事前相談が必要` / `受付終了` / `受付開始前` / `最新情報を確認中` / `受付状況不明`
4. **PDFの版が上がった場合**: ファイル名置換だけで終わらせず、追加・削除によるページ番号のずれを全件確認し、該当ページの `#page=N` と本文表記を一致させる。
5. **連動ファイルの更新**:
   - `sources/guide-edition-watch.json` の `pageClaim` / `sourceClaim` / `documentUrl`
   - 期限は `public-data/recovery/deadlines.json` だけを直す（正本）。各ページの期限の1行（`DEADLINE_LINE`）と「期限が近い手続き」（`NEAR_DEADLINES`）は `node tools/build-near-deadlines.mjs` が書き出す
   - 内容の確認日は、公式ページを実際に開いた日だけを、そのページの `<meta name="content-checked">` か元データの `checked` に書く。帯の表示は `node tools/build-page-freshness.mjs` と `org-site.js` が作る
   - 大きな誤りを直したときは、`about.html#corrections` の訂正の履歴に、日付・ページ・内容を足す
   - 関連テスト（`scripts/test-*.mjs`）の期待値（一次情報を根拠に変更）
   - `sources/site-topics.json` への更新履歴追記
6. **検証**: `npm run preflight` を実行し、全チェックが通過することを確認する。

### 「暮らしの支援」ガイド（5市町）のカード

- カードは、制度名・内容・期限・電話を先に見せ、残りを `<details class="uto-card-more">` に入れる。
- 期限と受付終了は `uto-card-due` か `DEADLINE_LINE` に書き、折りたたみの中だけに書かない（`scripts/test-living-support-cards.mjs` が検査）。

## 3. やさしい日本語の編集ルール

- 結論を先に書く。一文を短くする。
- 難しい行政用語には補足を添える（例: 自費解体費用償還 → 自分で支払った解体費用の払い戻し）。
- 正式制度名は残す。和暦を使う場合は必要に応じて西暦を併記する。
- 「必ず支給されます」「誰でも利用できます」などの根拠のない断定を避ける。
- 通常制度と災害特例（特に受付終了した特例）を明確に区別する。
