# わたしの生活再建ナビ データモデル（MY_RECOVERY_DATA_MODEL）

- `config/recovery-questions.json`: 7つの質問・選択肢・ヘルプ文言
- `public-data/recovery/programs.json`（v2.0.0）: 確認済み支援制度。共通制度は `byMunicipality` マップで自治体ごとの窓口・電話・解説リンク・公式URLを分離し、他自治体の情報を絶対に出しません。`requiresDamageGrade` フラグで被害判定不要の相談窓口への不要注意を抑制します。
- `public-data/recovery/deadlines.json`（v2.0.0）: 複数回募集・複数期限対応（`deadlineId`, `programId`, `municipalityId`, `round`, `deadlineType`, `date`, `endAt`, `timeZone`, `officialStatus`, `url`, `verifiedAt`）。申請期限と工事完了期限を区別します。
- `public-data/recovery/checklist.json`: A〜Jの10カテゴリ・9ステータス定義・項目一覧

すべての制度・金額・期限・電話番号は一次資料に基づき管理し、画面JS内にハードコードしません。
