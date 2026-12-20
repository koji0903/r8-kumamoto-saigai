import { readFile, writeFile } from "node:fs/promises";

// 閲覧中の市の会議本文だけを配信し、他市は相互リンクに必要な項目を残す。
const dir = new URL("../data/generated/", import.meta.url);
const source = await readFile(new URL("municipality-hq-data.js", dir), "utf8");
const data = JSON.parse(source.match(/window\.MUNICIPALITY_HQ\s*=\s*([\s\S]+);\s*$/)[1]);
for (const city of data.municipalities) {
  if (!/^[a-z-]+$/.test(city.key)) throw new Error("市の識別子が不正です");
  const municipalities = data.municipalities.map(item => item.key === city.key
    ? item : { key: item.key, name: item.name, page: item.page });
  const target = new URL(`hq-page-${city.key}.js`, dir);
  const output = "// 生成元 tools/build-hq-page-data.mjs\nwindow.MUNICIPALITY_HQ = " +
    JSON.stringify({ ...data, municipalities }) + ";\n";
  if (process.argv.includes("--check")) {
    if (await readFile(target, "utf8") !== output) throw new Error(target.pathname + " を更新してください");
  } else {
    await writeFile(target, output);
  }
}
