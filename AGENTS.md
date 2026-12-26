# サイト制作ルール

## 新規ページとOGP

- 公開用のHTMLページを新規作成・改名した場合は、作業完了前に必ず `node tools/build-seo.mjs` を実行する。
- 各ページには `title` と空でない `meta[name="description"]` を記述する。OGP、X（Twitter）カード、canonical、robots は手作業で追加せず、`tools/build-seo.mjs` で生成する。
- ページ固有のOGP画像が必要な場合は、1200×630pxのPNGを用意し、`tools/build-seo.mjs` の `specialImages` と `tools/build-ogp-images.py` に登録する。
- 完了前に `node tools/build-seo.mjs --check` と `node scripts/test-ogp.mjs` を実行し、すべて成功することを確認する。
- 検索エンジン確認用HTML（`google*.html`）以外のルート直下のHTMLは、OGP検証の対象から除外しない。

## トップページトピックスと自動更新

- 公開ページの新規作成、重要な制度・ガイドの改修を行った場合は、作業完了前に `sources/site-topics.json` に更新情報（日付、カテゴリ、バッジ、タイトル、URL、内容の把握できる要約）を追記する。
- 自治体からの公式発信自動収集（GitHub Actions / `tools/fetch-official-topics.mjs`）およびローカルビルド（`npm run preflight`）により、トップページ（`index.html`）のトピックスセクションと `data/generated/home-topics.js` が自動更新される。
- 完了前に `node tools/build-home-topics.mjs --check` および `node scripts/test-home-topics.mjs` を含む検査を通過することを確認する。

## 暮らしの支援ガイドの掲載監視

- 宇土市・宇城市・氷川町・八代市・熊本市の「暮らしの支援・補助金 総合ガイド」は、`scripts/monitor-living-support-coverage.mjs` が自治体公式の制度一覧・カテゴリ索引と突き合わせて掲載漏れとリンク切れを監視する（毎日GitHub Actionsで実行）。
- 監視対象の索引URLと対象外（制度でない記事）は `sources/living-support-coverage-targets.json` で管理する。制度でない記事を検出した場合は、除外理由を添えて `known` に追加する。
- 検出結果は `reports/living-support-coverage.json` に保存し、前回レポートに無かった項目だけを新規として扱う。新規があれば `--check` が終了コード1を返し、WorkflowがIssueを作成する。
- 自治体サイトのWAFがGitHub Actionsからのアクセスを拒否することがある（宇土市で403を確認）。403・429・5xxは「リンク切れ」ではなく判定不能として記録し、索引を取得できなかった自治体はWorkflowのwarningに出す。続く場合は手元で `npm run monitor:living-support` を実行して確認する。
- カードを追加・削除した場合は、ヒーローバッジ・絞り込み表示・セクションの件数表記と `scripts/test-living-support.mjs` / `scripts/test-uto-support.mjs` の期待値を合わせて更新する。

## 公式資料の版・基準日の監視

- 版や基準日のついた公式資料（八代市の被災者応援ガイドブック、宇城市の各種制度の概要、熊本市の被災者支援メニュー、宇土市の被災者支援制度ハンドブック）を引用しているガイドページは、`scripts/monitor-guide-editions.mjs` が版の差し替えを監視する（毎日10:05 JSTにGitHub Actionsで実行）。
- 対応表は `sources/guide-edition-watch.json` で管理する。`pageClaim` はガイドページ本文に必ず含まれる版・基準日の表記、`sourceClaim` は公式ページのリンク文字列に含まれる表記。公式が版を上げると `sourceClaim` が消えるため、リンク切れになる前に気づける。
- 公式ページから資料リンクをたどれない対象は `sourceClaim` を `null` にし、理由を `note` に書く。
- 版・基準日がリンク名ではなく本文の注記に出る自治体（宇土市）は、`sourceClaimScope` を `"body"` にして本文テキストと突き合わせる。
- 資料が別の記事へ引っ越すことがある。旧記事は本文だけ空になって200を返し続けるため、`sourceUrl` の生死では気づけない。引用先PDFが404になったら、まず市の現行の掲載ページを探し直す。
- 版が上がったときは、金額・期限・制度構成を新しい資料と照合したうえで、**資料の該当ページへのリンクを張り直す**。版が変わるとページ番号がずれるため、ファイル名だけの差し替えでは誤ったページを指す。
- 基準日は、PDFの作成日時（メタデータ）ではなく**資料自身が表紙に書いている日付**を使う。両者は一致しないことがある。
- ページの版表記を変えたら、`sources/guide-edition-watch.json` の `pageClaim` と `scripts/test-guide-freshness-consistency.mjs` の期待値もあわせて更新する。

## 作業完了前の検査

- コード、HTML、CSS、データ、Workflowのいずれかを変更した場合は、完了前に必ず `npm run preflight` を実行する。
- `npm run preflight` が更新したSEO・サイト内検索・トピックスの生成物も、作業の差分に含める。
- GitHub Actions とローカルの検査は `tools/validate-site.mjs` を共用する。検査を追加する場合は個別のWorkflowに重複記載しない。

## デザインシステムとフロントエンド変更

- HTML・CSS・UI系JavaScriptを新規作成または修正する前に、必ずルートの `DESIGN.md` および `.agents/skills/frontend-design-system/SKILL.md` を読む。
- 間隔・角丸・フォントサイズ・色・コンポーネントサイズは `design-system.css` の Design Tokens を使用し、未定義の独自値を勝手に指定しない。
- 変更後は `npm run preflight` に加えて、可能であれば実ブラウザ計測（`npm run audit:design` / `npm run audit:mobile`）とスクリーンショット確認（375px / 768px / 1280px）を実施する。
