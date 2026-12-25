# tools/legacy — 過去の作業記録用スクリプト

ここにあるスクリプトは、ページの初期生成や、特定の版の公式資料をサイトへ反映したときに使ったものです。
**現行のページ生成・検査には使っていません。** `npm run preflight` や GitHub Actions からも呼ばれません
（`.github/workflows/validate-site.yml` で Python の構文検査だけ行っています）。

削除せずに残しているのは、次の版を反映するときやページを作り直すときに「前回どう読み取り、どう組み立てたか」を参照できるようにするためです。

## living-support/ — 暮らしの支援・補助金 総合ガイドの初期生成

| ファイル | 生成していたページ |
| --- | --- |
| `generate_uto_support.py` | `uto-support.html` |
| `generate_uki_support.py` | `uki-living-support.html` |
| `generate_hikawa_support.py` | `hikawa-living-support.html` |
| `generate_yatsushiro_support.py` | `yatsushiro-living-support.html` |

ページの初期生成に使ったスクリプトです。その後、制度カードの追加（保育料減免・井戸水検査補助など）や期限・窓口の更新は
**HTMLを直接編集して行っており、スクリプトには反映されていません。** 2026-12-25 に一時コピーで実行して比べたところ、
4ページ合計で約3,100行が消え、制度カードの要素も3〜4割減りました。現在の正本は各HTMLです。

- 誤実行を防ぐため `--legacy-ok` を付けない限り停止します。
- `scripts/test-uto-current-desk.mjs` は、旧窓口名が再混入しないよう `generate_uto_support.py` も検査対象にしています。

## yatsushiro-guidebook/ — 八代市「被災者応援ガイドブック」

| ファイル | 使った版 | 内容 |
| --- | --- | --- |
| `map_all_programs.py` | 第8版 | PDF（`yatsushiro_v8.pdf`、リポジトリには含まない）の目次と本文から制度一覧を抽出し `programs_v8_raw.json` を出力 |
| `parse_v8_precise.py` | 第8版 | `programs_v8_raw.json` を整形して `v8_parsed_programs.json` を出力 |
| `update_yatsushiro_support_v8.py` | 第8版 | `yatsushiro-support.html` の版表記・制度数などを第8版へ書き換え |
| `parse_yatsushiro_v10.py` | 第10版 | `python3 parse_yatsushiro_v10.py <PDF> <出力JSON>` で制度単位に構造化（入出力を引数で受けるので、次の版でも参考にしやすい） |
| `yatsushiro_v10_programs.json` | 第10版 | 上記の出力 |
| `build_rich_yatsushiro_catalog.py` | 第10版 | 制度JSONから制度カードのHTML（`generated_catalog.html`）を生成 |
| `generated_catalog.html` | 第10版 | 上記の出力 |
| `apply_rich_catalog.py` | 第10版 | `generated_catalog.html` を `yatsushiro-support.html` に差し込み |
| `update_yatsushiro_support_v10.py` | 第10版 | 版表記・制度カードを第10版へ書き換え |
| `update_yatsushiro_support.py` | 初期 | 初期の版表記の書き換え |

### 注意

- `yatsushiro-support.html` を書き換えるスクリプト（`update_*.py`, `apply_rich_catalog.py`）は、
  **実行すると現行ページを古い版の内容で上書きします。** 誤実行を防ぐため `--legacy-ok` を付けない限り停止します。
- 新しい版を反映するときは、AGENTS.md「公式資料の版・基準日の監視」の手順に従い、
  制度ごとに金額・期限・対象者と PDF の該当ページを照合してください。ファイル名の置換だけで済ませないこと。
- スクリプトはリポジトリのルートをカレントディレクトリにして実行する前提でパスを書いています。
