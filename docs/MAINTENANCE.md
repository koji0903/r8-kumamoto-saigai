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
