#!/usr/bin/env python3
import sys as _legacy_sys
if "--legacy-ok" not in _legacy_sys.argv:
    _legacy_sys.exit("このスクリプトは過去の版の反映に使った記録用です。現行の yatsushiro-support.html を古い版で上書きするため、通常は実行しないでください（tools/legacy/README.md 参照）。")
import re

with open("yatsushiro-support.html", "r", encoding="utf-8") as f:
    html = f.read()

with open("tools/legacy/yatsushiro-guidebook/generated_catalog.html", "r", encoding="utf-8") as f:
    new_catalog = f.read()

# カタログ部分を置換
pattern = r'<div class="ys-catalog-grid" id="ysCatalog">.*?</div>(?=\s*<p id="ysNoResult")'
assert re.search(pattern, html, flags=re.DOTALL), "カタログ部分が見つかりません"

html = re.sub(pattern, new_catalog, html, flags=re.DOTALL)

# 原資料リンクの「第7版 PDF（62ページ）」を第8版に更新
html = html.replace(
    '<b>第7版 PDF（62ページ）</b><span>2026年9月21日現在 ↗</span>',
    '<b>第8版 PDF（71ページ）</b><span>2026年10月9日現在 ↗</span>'
)

with open("yatsushiro-support.html", "w", encoding="utf-8") as f:
    f.write(html)

print("yatsushiro-support.html にリッチカタログを反映しました。")
