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

- ルート直下: 公開HTML（84ファイル・URL維持のため原則移動しない）、共通基盤CSS/JS（`styles.css`, `design-system.css`, `org-site.css`, `org-site.js`, `site-search.css/js` 等）
- `assets/ogp/`: ページ専用OGP画像（87枚）
- `assets/css/municipalities/`, `assets/js/municipalities/`: 自治体別CSS（28件）・JS（26件）
- `assets/css/pages/`, `assets/js/pages/`: `reconstruction*` ページ別CSS（13件）・JS（11件）
- `config/`: ページマスタ（`pages.json`）、受付状況定義（`reception-statuses.json`）、サイト局面（`site-phase.json`）、ナビ設定等
- `sources/`: 手動管理する一次資料・更新情報（`site-topics.json`, `guide-edition-watch.json`, `living-support-coverage-targets.json`, `priority-support-matrix.json` 等）
- `data/generated/`: 自動収集・ビルド生成データ
- `scripts/`: 監視・監査・ページマスタ生成・各種自動テスト
- `tools/`: SEO/OGP/トピックス/各ガイド生成スクリプトおよび `validate-site.mjs`
- `reports/`: 棚卸し・監査・監視レポート（`site-inventory.json`, `site-audit.md`, `guide-edition-watch.json` 等）
- `docs/`: 設計・運用・保守ドキュメント
