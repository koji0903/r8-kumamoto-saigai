# わたしの生活再建ナビ データモデル（MY_RECOVERY_DATA_MODEL）

- `config/recovery-questions.json`: 7つの質問・選択肢・ヘルプ文言
- `public-data/recovery/programs.json`: 確認済み支援制度（`programId`, `municipalityIds`, `supportType`, `damageGrades`, `ownership`, `needs`, `household`, `status`, `amount`, `deadline`, `firstStep`, `documents`, `caution`, `contactName`, `phone`, `officialUrl`, `sourceLabel`, `verifiedAt`, `checklistId`）
- `public-data/recovery/deadlines.json`: 申請期限・募集期間・相談会開催日（JST判定）
- `public-data/recovery/checklist.json`: A〜Jの10カテゴリ・9ステータス定義・項目一覧

すべての制度・金額・期限・電話番号は一次資料に基づき管理し、画面JS内にハードコードしません。
