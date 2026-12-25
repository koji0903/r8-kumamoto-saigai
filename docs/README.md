# docs — 運営・開発ドキュメント索引

まず読むのは直下の基本文書です。テーマ別の設計書・監査記録・自動生成ステータスはサブフォルダにまとめています。
配置ルールは `scripts/test-file-layout.mjs` で検査しています（直下に新しい文書を置くと `npm run preflight` が失敗します）。

## 基本文書（docs/ 直下）

| 文書 | 内容 |
| --- | --- |
| [SITE_ARCHITECTURE.md](SITE_ARCHITECTURE.md) | サイト構成・ファイル配置ルール・生成処理の全体像 |
| [CONTENT_MANAGEMENT.md](CONTENT_MANAGEMENT.md) | 制度情報・ページ・トピックスの更新手順 |
| [MAINTENANCE.md](MAINTENANCE.md) | 日常の保守、自動監視レポートの読み方 |
| [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) | 公開前チェックリスト |
| [design-system.md](design-system.md) | デザインシステムの正本（`design-system.css` の仕様） |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | デザイントークン・部品の早見表（詳細は design-system.md） |

## reconstruction/ — 「暮らしの再建」機能

`reconstruction*.html` と `public-data/reconstruction/`、自治体公式情報ナビに関する文書。

- **自動生成ステータス（手で編集しない）**：`reconstruction-*-status.md`、`reconstruction-source-review-queue.md`。
  `scripts/build-reconstruction-*-status.mjs` などが書き出し、GitHub Actions（`refresh-official-data.yml`）が更新をコミットします。
- **設計・仕様**：`reconstruction-core-product.md`、`reconstruction-data-design.md`、`reconstruction-public-data.md`、
  `life-reconstruction-information-architecture.md`、`livelihood-recovery-consultation-navigator-design.md`、
  `municipality-official-navigation.md`、`reconstruction-action-navigation.md` ほか
- **運用手順**：`reconstruction-operations.md`、`reconstruction-official-nav-operations.md`、`reconstruction-source-change-operations.md`
- **監査・QA・利用者テスト**：`reconstruction-*-audit.md`、`reconstruction-integrated-qa.md`、`reconstruction-user-test*.md`
- `releases/` リリース記録、`reviews/` 制度ごとの人手レビューシート、`user-tests/` 利用者テストの個票

## my-recovery/ — 「わたしの生活再建ナビ」（my-recovery.html）

概要（`MY_RECOVERY_OVERVIEW.md`）、データモデル、候補抽出ルール、プライバシー仕様、保守手順、支援員向けガイド。

## archive/ — 過去の調査・分析（作成時点の記録）

内容は作成時点のまま保存しています。現在の構成とは異なる記述があるため、最新の情報は基本文書を参照してください。

- `current-system-analysis.md`（2026-08-09 現行システム分析）
- `site-ui-audit.md`（2026-08-10 UI/UX監査）
- `donation-management-pre-implementation-analysis.md`（2026-08-14 寄付金管理機能の事前分析）
