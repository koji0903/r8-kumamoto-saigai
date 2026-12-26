# デザインシステム（DESIGN_SYSTEM）

実体は `design-system.css` を正本とし、サイト全体の安心感・信頼感・読みやすさ・操作性を統一します。
既存の `docs/design-system.md` も併せて参照してください。

## 1. カラーパレット

| トークン | 値 | 用途 |
|---|---|---|
| `--color-brand-primary` | `#13756a` | 主ボタン・ブランド強調 |
| `--color-brand-primary-dark` | `#123f38` | 濃い見出し・リンク強調 |
| `--color-brand-secondary` | `#315f77` | 補助・記録系アクセント |
| `--color-background` | `#f8faf8` | ベース背景 |
| `--color-background-subtle` | `#f1f7f4` | セクション切替背景 |
| `--color-surface` | `#fff` | カード背景 |
| `--color-text` | `#183b35` | 本文テキスト |
| `--color-text-muted` | `#4d625b` | 補足テキスト |
| `--color-emergency` | `#a83c33` | 緊急情報 |
| `--color-warning` | `#856413` | 注意・締切接近 |
| `--color-focus` | `#f0bd38` | キーボードフォーカス表示 |

## 2. タイポグラフィと操作サイズ

- フォント: `BIZ UDPGothic`, `Noto Sans JP` を優先（可読性重視）
- 本文: `1rem`（16px）〜 `1.125rem`（18px）、行間 `1.9`
- 補足情報（`--text-caption`）: `0.875rem`（14px）以上を確保
- タッチターゲット（`--touch-target-min`）: `3rem`（48px）以上

## 3. 受付状況バッジ（色＋文字の併用）

`.ds-status` と `data-status` 属性を使用します（`config/reception-statuses.json` 準拠）。

- `data-status="open"`: 受付中
- `data-status="closing"`: まもなく締切
- `data-status="consult"`: 事前相談が必要
- `data-status="closed"`: 受付終了
- `data-status="upcoming"`: 受付開始前
- `data-status="checking"`: 最新情報を確認中
- `data-status="unknown"`: 受付状況不明

## 4. アクセシビリティと動きの軽減

- フォーカスリング（`:focus-visible`）は `4px solid var(--color-focus)` を維持する。
- `prefers-reduced-motion: reduce` では全アニメーション・トランジションを無効化する。
- JavaScript無効時でも `<noscript>` と静的HTMLにより主要な導線・連絡先・公式情報へ到達できるようにする。
- 緊急情報（`data-priority="critical"`）はアニメーション完了を待たずに即座に表示する。

## 5. 視覚化・構造化UIコンポーネント（全ページ共通）

文章が長くならないよう、`design-system.css` の以下の純CSSコンポーネント（JS無効時でも動作）を全ページで共通利用します。

| クラス | 用途 |
|---|---|
| `.ds-prose` | 可読幅の制限（`max-width: 68ch` / `line-height: 1.78`） |
| `.ds-kpi-grid` / `.ds-kpi` | 重要数値・結論のハイライト表示（`data-tone="brand\|support\|warning\|emergency"`） |
| `.ds-feature-grid` / `.ds-feature-card` / `.ds-icon-box` | 特徴・並列情報の統一アイコン付き3カラムカード |
| `.ds-visual-block` / `.ds-flow` / `.ds-flow-step` | 手順・仕組み・流れの矢印付きステップフロー図（PC横並び・スマホ縦並び） |
| `.ds-bar-chart` / `.ds-bar-row` / `.ds-bar-track` / `.ds-bar-fill` | 数値・割合・上限額の横棒グラフ（`style="--value:75%"`） |
| `.ds-progress` / `.ds-progress-fill` | 進捗・達成率のプログレスバー |
| `.ds-donut-wrap` / `.ds-donut` | CSS `conic-gradient` ドーナツチャート（`style="--pct:75"`） |
| `.ds-callout` | セマンティック要点ボックス（`data-tone="info\|warning\|danger"`） |
| `.ds-empty` | SVGグラフィック付きの空状態（Empty State） |

※ グリッドの最小幅は `minmax(min(100%, ...), 1fr)` を使用し、320px幅でも横スクロールが発生しないようにします。
