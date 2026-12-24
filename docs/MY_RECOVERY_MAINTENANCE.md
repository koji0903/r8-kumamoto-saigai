# わたしの生活再建ナビ 保守・更新手順（MY_RECOVERY_MAINTENANCE）

1. 自治体の公式資料（版・期限・金額・窓口）が変わったら、`public-data/recovery/programs.json` と `public-data/recovery/deadlines.json` を更新する。
2. 受付終了した制度は削除せず `status: "closed"` へ変更し、過去の保存利用者が誤認しないようにする。
3. 更新後は `npm run preflight` を実行し、`scripts/test-my-recovery.mjs`（20シナリオ・プライバシー・ICS・禁止表現）を含む全テストの通過を確認する。
