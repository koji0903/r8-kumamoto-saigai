import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const files = [
  ...readdirSync(".").filter(name => /\.(html|js)$/.test(name)),
  "tools/build-seo.mjs",
  "tools/legacy/living-support/generate_uto_support.py",
  "data/reconstruction/uto-emergency-repair.json",
  "sources/priority-support-matrix.json",
];

for (const file of files) {
  let content = readFileSync(file, "utf8");
  if (file === "uto-bulletin.html") {
    const archived = /<p class="bulletin-inline-contact">発行当時：すまい再建支援室[^\n]*?href="#current-desk"/g;
    assert.equal(content.match(archived)?.length, 3, "紙面の旧窓口から現行案内へのリンク");
    content = content.replace(archived, "");
  }
  if (file === "uto-fukko-hq.html") {
    content = content.replace("健康福祉部「すまい再建支援室」を改め、総務部内に「復興支援室」を設置", "");
  }
  assert.doesNotMatch(content.normalize("NFKC").replace(/\s/g, ""), /(?:すまい|住まい|住い|スマイ)再建支援室/, file);
  if (/^uto-(repair|bulletin|support)\.html$/.test(file)) {
    for (const item of ["復興支援室", "市民交流スペース", "9:00〜12:00／13:00〜16:00", "tel:0964276647", "tel:0964276697"]) {
      assert.ok(content.includes(item), file + " に " + item + " がありません");
    }
  }
}
console.log("宇土市の現行窓口と旧名称の使用箇所 OK");
