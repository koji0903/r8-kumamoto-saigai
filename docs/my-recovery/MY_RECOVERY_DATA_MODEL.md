# わたしの生活再建ナビ データモデル（MY_RECOVERY_DATA_MODEL）

- `config/recovery-questions.json`: 7つの質問・選択肢・ヘルプ文言
- `public-data/recovery/programs.json`（v2.0.0）: 確認済み支援制度（31件）。共通制度は `byMunicipality` マップで自治体ごとの窓口・電話・解説リンク・公式URLを分離し、他自治体の情報を絶対に出しません。`requiresDamageGrade` フラグで被害判定不要の相談窓口への不要注意を抑制します。手続きが複数ある制度（例：熊本市公費解体・自費解体）は `procedures` で分離します。
- `public-data/recovery/deadlines.json`（v2.0.0）: 複数回募集・申請方法別・複数期限対応（27件：`deadlineId`, `programId`, `procedureId`, `municipalityId`, `scope`, `certificateType`, `applicationMethod`, `applicationStage`, `round`, `deadlineType`, `date`, `endAt`, `timeZone`, `officialStatus`, `url`, `verifiedAt`）。申請期限・不足書類提出期限・工事完了期限・再発行随時受付を区別します。
- `public-data/recovery/checklist.json`: A〜Jの10カテゴリ・10ステータス定義・16項目一覧。進捗・確認日は `assets/js/recovery/progress.js` により `自治体ID::制度ID::項目ID` の3要素キーで独立管理し、旧形式キーは自動複製せず `legacyChecklistRecords` に安全退避します。

すべての制度・金額・期限・電話番号は一次資料に基づき管理し、画面JS内にハードコードしません。
