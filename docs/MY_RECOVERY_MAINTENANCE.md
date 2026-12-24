# わたしの生活再建ナビ 保守・更新手順（MY_RECOVERY_MAINTENANCE）

1. 自治体の公式資料（版・期限・金額・窓口）が変わったら、`public-data/recovery/programs.json` と `public-data/recovery/deadlines.json` を更新する。
2. 受付終了した制度は削除せず `status: "closed"` へ変更し、過去の保存利用者が誤認しないようにする。
3. 更新後は `node scripts/build-my-recovery-reports.mjs` で品質・収録範囲レポートを再生成し、`npm run preflight` を実行して `scripts/test-my-recovery.mjs`（申請方法別期限・申請後支援・制度別キー移行・共通集計・動的リンク＆アンカー検査・ICS UTC時刻・プライバシー・禁止表現）を含む全テストの通過を確認する。
