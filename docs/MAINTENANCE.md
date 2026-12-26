# 継続運用・保守手順（MAINTENANCE）

## 1. 定期監視レポートの確認

以下のレポートを確認し、未解決項目を優先度（P0〜P3）で管理します。

| レポート | 内容 | 実行コマンド |
|---|---|---|
| `reports/guide-edition-watch.json` | 公式資料の版・基準日差し替え検知 | `npm run monitor:editions` |
| `reports/guide-official-watch.json` | 主要ガイド28件の一次情報ページ変更検知 | `npm run monitor:guides` |
| `reports/living-support-coverage.json` | 5自治体の暮らしの支援ガイド掲載漏れ・リンク切れ | `npm run monitor:living-support` |
| `reports/all-page-official-link-watch.json` | 全公開ページの公式リンク生死・403判定不能 | `npm run monitor:all-pages` |
| `reports/site-inventory.json` / `reports/site-audit.md` | 全HTMLの棚卸し・サイトマップ漏れ・a11y簡易検査 | `node scripts/audit-site-inventory.mjs` |
| `reports/reconstruction-source-review-queue.json` | 収集ソースの変更確認待ちキュー | 自動収集ワークフロー |
| `reports/mobile-layout-audit.json` | 全公開ページ × 7幅（320〜1440px）の横スクロール・コンソールエラー・サイト内ファイルの読み込み失敗 | `npm run audit:mobile`（要Chrome） |
| `reports/scenario-walkthrough.json` / `.md` | 利用者像12件ごとの、トップページから目的ページまでのタップ回数・電話リンク・公式リンク・誤誘導 | `npm run audit:scenarios`（要Chrome） |

### 内容の点検（期限切れ・確認日・食い違い）

- `node scripts/check-expired-deadlines.mjs`：過ぎた期限を「受付中」のように書いている箇所を探す。`--today=2027-02-01` のように日付を変えて、先に確かめられる。
- `node scripts/report-content-health.mjs`：期限切れ、確認日が30日を超えたページ、対象の災害名がないページをまとめる。毎日の更新Workflowが、対象ごとに1件のIssueにする。
- `node scripts/test-deadline-consistency.mjs`：同じ制度・同じ市町の期限が、ページの間で食い違っていないかを調べる。
- 監視のIssueは `scripts/sync-monitor-issues.mjs` が対象ごとに1件へまとめ、解決したら閉じる。目印（`monitor-key`）のない以前のIssueには触れない。

## 2. 判定不能（403/429/5xx/タイムアウト）の扱い

- HTTP 403 / 429 / 5xx / タイムアウトは「リンク切れ」と混同せず「判定不能」として記録する。
- 宇土市などWAFでGitHub Actionsからのアクセスを拒否する自治体は、手元で再確認する。
- **自動取得に成功したという理由だけで「内容確認済み」に更新しない。** 必ず人が一次情報の内容を確認した日時と区別して扱う。

## 3. サイト局面の切り替え

`config/site-phase.json` の `phase`（`emergency` / `transition` / `reconstruction`）を更新したあと、以下を実行します。

```bash
node scripts/build-site-phase.mjs
npm run preflight
```

年末年始の案内のように日付で役目を終える欄は、要素に `data-hide-from="2027-01-04"` を付けると、その日から表示されなくなる（日本時間）。

## 4. 表示崩れ・エラーの実ブラウザ点検（audit:mobile）

`npm run audit:mobile` は Chrome をヘッドレスで起動し、全公開ページを 320 / 375 / 390 / 430 / 768 / 1024 / 1440px で開いて次を調べます。Chrome が必要なので `npm run preflight` には含めていません。CSS・共通メニュー・JavaScript の読み込みを変えたときや、公開前に実行してください。

- 横スクロール（ページ幅が画面幅を超える）と、はみ出している要素。要素が見つからない場合は、疑似要素（`::before`/`::after`）を持つ要素を報告します
- コンソールエラー・JavaScriptの例外
- サイト内のCSS/JS/画像/データの読み込み失敗（JavaScriptが後から読み込むファイルも含む）

```bash
npm run audit:mobile                                   # 全ページ（約10分）。reports/mobile-layout-audit.json を更新
npm run audit:mobile -- uki-support.html disaster.html # 指定ページだけ（レポートは更新しない）
```

- 外部サイトへの通信は遮断します（Webフォントのみ許可）。自治体サイトなどに負荷はかかりません。
- `api/`（お問い合わせフォームの Vercel Functions）は手元の静的サーバーでは動かないため、読み込み失敗として数えません。
- ヘッドレスChromeの `--window-size` は幅500px未満を再現できないため、スクリーンショットで幅の狭い表示を確かめる場合もこのスクリプトと同じく DevTools Protocol で画面幅を指定してください。

## 5. 利用シナリオの到達確認（audit:scenarios）

`npm run audit:scenarios` は、[sources/user-scenarios.json](../sources/user-scenarios.json) に定義した利用者像（スマートフォンに不慣れな75歳の方、半壊した宇土市民、仮設住宅を探す家族など12件）ごとに、スマートフォン幅（375px）でトップページから目的のページまで実際に進めるかを確かめます。Chrome が必要なので `npm run preflight` には含めていません。トップページ・共通メニュー・困りごとの入口を変えたとき、ページを追加・統合したときに実行してください（約1分）。

1. 全公開ページを開き、JavaScript 実行後のリンクを集めます。画面に出ているリンクは1タップ、メニュー等に隠れたリンクは「開く」を足して2タップと数えます。
2. 利用者は各ページの上の方しか見ないことが多いので、まず各ページの上から4画面以内のリンクだけで最少タップの経路を探します。たどれない場合だけフッター等の深いリンクも使い、「注意」として記録します。
3. 到達先で、電話リンク・公式サイトへのリンク・必要な記載・あってはならない記載（受付終了した制度が受付中に見える表記など）・必要なページ内の位置を確かめます。経路上に別の自治体専用ページ（`uto-`・`uki-` など）が出たら誤誘導として記録します。
4. 結果は `reports/scenario-walkthrough.json` と、読みやすい一覧の `reports/scenario-walkthrough.md` に保存します。「要改善」は到達できない・誤誘導・必要な情報がない、「注意」は見つけにくい・文字が小さい・押しにくい、です。

迷った箇所・理解しにくい言葉など、人が読んで判断した結果は [reports/scenario-review.md](../reports/scenario-review.md) に日付を付けて残します。

シナリオを足すときは `sources/user-scenarios.json` に、目的ページ（`targets`）、タップ回数の目安（`maxTaps`）、到達先で確かめる内容を書きます。目的ページ・ページ内の位置を変えたら、シナリオの定義も合わせて直してください。

実ブラウザ点検（`audit:mobile` / `audit:scenarios`）は、Chrome の起動・静的サーバー・外部通信の遮断を [scripts/headless-browser.mjs](../scripts/headless-browser.mjs) で共用しています。`alert` などのダイアログは自動で閉じて記録します。

## 6. 文字化けの検知・復旧手順

1. `scripts/test-official-articles-integrity.mjs`（`npm run preflight` で自動実行）により、全 `official-articles/*.html` および `sources/official/articles/*.json` の Unicode置換文字（`U+FFFD`）や EUC化け字（`ǯ`）を検査します。
2. 新たに文字化けを検知した場合、元記事が後日更新されている可能性があるため、**現在の内容で過去日付のアーカイブを上書きしません**。
3. 復元不能な記事は `bodyUnavailable: true`・`bodyHtml: ""` として公式原文ページへの案内を表示し、`reports/official-articles-integrity.json` に記録します。

## 7. 公的施設マップの更新（JS無効時 `<noscript>` 同期）

宇土・宇城・八代・氷川の公的施設データ（`assets/js/municipalities/*-public-services.js` の `FACILITIES`）を更新したら、以下を実行して `<noscript>` 用の静的全施設一覧を同期します。

```bash
node tools/build-public-services-noscript.mjs
npm run preflight
```

## 8. 市民からの訂正・改善連絡への対応

各ガイドページ末尾のフィードバック帯（`.org-feedback-strip`）から送信された訂正連絡（種別：`correction`）を受けたら、必ず自治体公式の一次情報を確認したうえで修正し、確認日を明記して `npm run preflight` を通過させてから反映します。
