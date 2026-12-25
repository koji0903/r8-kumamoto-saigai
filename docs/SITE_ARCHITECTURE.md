# サイト構成・情報設計（SITE_ARCHITECTURE）

よか隊ネット熊本公式サイト（`https://www.yokatainet.jp/`）は、被災された方・市民・高齢者・ご家族・支援者が迷わず一次情報にたどり着き、具体的な行動を取れるように設計された静的Webサイトです。

## 1. グローバルメニュー（5分類）

| 分類 | 主な対象 | 代表ページ |
|---|---|---|
| 支援を受けたい | 被災された方・ご家族 | `disaster.html`, `affected.html`, `reconstruction.html`, `demolition.html`, `temporary-housing.html`, `risai-certificate.html` |
| 地域から探す | 県内21市町村の住民・支援者 | `municipalities.html`, `uto-support.html`, `uto-handbook.html`, `uki-support.html`, `yatsushiro-support.html`, `hikawa-support.html`, `kumamoto-support.html` |
| 支援・協力したい | ボランティア・寄付検討者・支援団体 | `volunteer-centers.html`, `supporters.html`, `support.html`, `community-support.html`, `official.html` |
| 活動・記録を見る | 被災者・支援者・行政・報道 | `timeline.html`, `meetings.html`, `hq-*.html`, `official-timeline.html`, `official-water-recovery.html`, `official-response-tracks.html` |
| よか隊ネットについて | 一般利用者・団体関係者 | `about.html`, `join.html`, `contact.html`, `privacy.html`, `terms.html`, `accessibility.html`, `sitemap.html` |

## 2. ページ間の役割整理（類似ページの棲み分け）

- **`index.html`**: 団体の顔＋「必要な支援を、一緒に探します。」クイックファインダー＋最新トピックス。`config/site-phase.json` の局面（`emergency` / `transition` / `reconstruction`）で優先順位を切り替え可能。
- **`disaster.html`**: 災害情報の総合ポータル（被害全体像・緊急情報・支援入口）。
- **`affected.html`**: 困りごとから探す・最初に取るべき確認手順（相談先が分からない方向け）。
- **`guide.html`**: 支援制度の仕組み・用語・申請の基本ルール解説。
- **`reconstruction.html`**: 分野別（住まい・お金・証明・健康・子ども・仕事・農漁・暮らし）の生活再建ナビ。
- **`municipalities.html`**: 県内21市町村別の被害・窓口・公式発信ダッシュボード（`?tab=updates` で発信一覧）。
- **`priority-support-summary.html`**: 重点5市町（熊本市・宇土市・宇城市・氷川町・八代市）の制度横断比較・窓口一覧。
- **`municipality-support-compare.html`**: 21市町村×主要20制度の横並び比較。
- **`reconstruction-search.html`**: 21市町村公式情報のキーワード横断検索。
- **`reconstruction-official.html`**: 自治体×分野で公式一次情報リンクを絞り込むナビ。

## 3. 主要ページと宇土市の件数表記の定義

- **`uto-handbook.html`（69制度）**: 宇土市公式「被災者支援制度ハンドブック」（令和8年9月24日現在・全75ページ）準拠の収録数。
- **`uto-support.html`（72制度）**: 宇土市公式ページから確認した「暮らしの支援・補助金 総合ガイド」の主要カード件数。

## 4. ディレクトリ構成

- ルート直下: 公開HTML（85ファイル・URL維持のため移動しない）と、**複数ページで共有するCSS/JSだけ**
  - 全ページ共通の基盤: `styles.css`, `design-system.css`, `org-site.css`, `org-site.js`, `site-search.css/js`, `app.js`
  - 生成データ: `municipality-updates.js`（`tools/fetch-municipality-updates.mjs`）、`site-phase.js`（`scripts/build-site-phase.mjs`）
  - 複数ページの機能部品: `hq.js`, `municipality-*.css/js`, `official-timeline.css`, `public-services.css`, `support-map-links.css`, `demolition.css`, `demolition-checker.js`
- `assets/css/base/`: `styles.css` が `@import` する部品CSS（6件。HTMLから直接読まない）
- `assets/css/pages/`, `assets/js/pages/`: 1ページ専用のCSS（21件）・JS（26件）。`reconstruction*`、公式発信の可視化（`official-*`）、`alert-channels`、`shelters`、`meetings` の `minutes.js` など
- `assets/css/municipalities/`, `assets/js/municipalities/`: 自治体別ページのCSS（28件）・JS（26件）
- `assets/css/recovery/`, `assets/js/recovery/`: わたしの生活再建ナビ（`my-recovery.html`）
- `assets/ogp/`: ページ専用OGP画像
- `config/`: ページマスタ（`pages.json`）、受付状況定義（`reception-statuses.json`）、サイト局面（`site-phase.json`）、ナビ設定等
- `sources/`: 手動管理する一次資料・更新情報（`site-topics.json`, `guide-edition-watch.json`, `living-support-coverage-targets.json`, `priority-support-matrix.json` 等）
- `data/`: サイトが読むデータ。`data/generated/` は自動収集・ビルド生成（直接編集しない）
- `public-data/`: 公開JSON（`reconstruction/`、サイト内検索インデックス）
- `scripts/`: 監視・監査・ページマスタ生成と自動テスト（`test-*.mjs` は `tools/validate-site.mjs` が自動発見）
- `tools/`: SEO/OGP/トピックス/各ガイド生成・公式情報取得スクリプトと `validate-site.mjs`
- `tools/legacy/`: 過去の版の反映・ページの初期生成に使った記録用スクリプト（**通常は実行しない**。`tools/legacy/README.md`）。暮らしの支援ガイド4ページ（`uto-support.html` ほか）と八代市の被災者応援ガイドは、HTMLそのものが正本
- `reports/`: 棚卸し・監査・監視レポート（`site-inventory.json`, `site-audit.md`, `guide-edition-watch.json` 等）
- `docs/`: 運営・開発ドキュメント。索引は `docs/README.md`（基本文書は直下、`reconstruction/`・`my-recovery/`・`archive/` にテーマ別）
- `official-articles/`: 自治体公式発表の保存記事（当時の内容を保存。書き換えない）
- `api/`, `lib/`: お問い合わせフォームの Vercel Functions

### ファイル配置ルール

`scripts/test-file-layout.mjs` が `npm run preflight` の中で検査します。

1. 新しいページのCSS/JSは `assets/css/pages/`・`assets/js/pages/`（自治体別ページは `municipalities/`）に置く。ルート直下に置くとテストが失敗する。
2. 本当に複数ページで共有する部品だけをルートに置き、`scripts/test-file-layout.mjs` の共有一覧へ追加する。
3. `styles.css` に部品CSSを足すときは `assets/css/base/` に置いて `@import` する（HTMLの `?v=` では更新されないので、`@import` 側に `?v=` を付ける）。
4. `docs/` 直下には基本文書だけを置く。テーマ別の文書はサブフォルダに置き、`docs/README.md` の索引に追記する。
5. JavaScript の構文検査は Git 管理下の `*.js`/`*.mjs` を自動で対象にする（`vendor/` を除く）。個別登録は不要。
