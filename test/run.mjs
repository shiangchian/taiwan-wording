import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { check, fix } from "../skills/taiwan-wording/scripts/check.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0, count = 0;
const expect = (ok, title, more = "") => { count++; if (!ok) { failed++; console.log(`FAIL  ${title}   ${more}`); } };

const FIXED = [
  ["這個軟件支持視頻通話", "這個軟體支持視訊通話"],
  ["点击链接下载软件", "點擊連結下載軟體"],
  ["請打印文檔並保存到U盤", "請列印文件並保存到隨身碟"],
  ["他說:“服務器壞了,請稍等。”", "他說：「伺服器壞了，請稍等。」"],
  ["以后這里的范圍會更大，关于頭發的問題", "以後這裡的範圍會更大，關於頭髮的問題"],
  ["特朗普去新西蘭喝酸奶", "川普去紐西蘭喝酸奶"],
  ["空氣質量很好，質量守恆", "空氣品質很好，質量守恆"],
  ["发现头发很长", "发現頭髮很長"],
  ["面向對象編程", "物件導向程式設計"],
  ["看 `視頻` 和 https://a.tw/視頻 的視頻", "看 `視頻` 和 https://a.tw/視頻 的影片"],
  ["裏面(很暗)", "裡面（很暗）"]
];
for (const [before, after] of FIXED) { const got = fix(before); expect(got === after, `${before} becomes ${after}`, `got ${got}`); expect(!check(after).found.some(f => f.kind === "fix"), `${after} is left alone`, JSON.stringify(check(after).found)); }

const FINE = ["博客來的書", "人際網絡", "公司的內存取速度", "辦公交通費", "當初中獎的人", "我把門打開，拍打車窗", "相關系所的公告", "方面包圍了敵人", "助手表示同意", "口頭發表", "頭發現了", "領導游擊隊", "機制作用", "放寬帶來的好處", "容納米粒", "加入職業工會", "引導彈性工時", "比特幣和字節跳動", "收容兼容並蓄", "建立馬戲團", "刺激活動", "轉接口頭", "菠蘿麵包", "通信息事寧人", "的士兵", "方便面對面談", "The U盤A", "梵高僧", "調用度量", "增加載重"];
for (const text of FINE) { const bad = check(text).found.filter(f => f.kind !== "look" && !(text.includes("U盤") && f.from === "U盤")); expect(!bad.length, `"${text}" is fine`, bad.map(f => `${f.from}→${f.to}`).join()); }

for (const [text, from] of [["產品的質量不好", "質量"], ["收到你的信息", "信息"], ["請掃碼付款", "掃碼"]]) expect(check(text).found.some(f => f.kind === "pick" && f.from === from), `${from} needs a choice`);
for (const [text, from] of [["程序有錯誤", "程序"], ["點菜單", "菜單"], ["《軟件的故事》", "軟件"]]) expect(check(text).found.some(f => f.kind === "look" && f.from === from), `${from} needs a look`);
expect(check("這不是工具，而是夥伴。值得注意的是，它很快。").habits.length === 2, "stiff phrases are counted");
expect(check("第一行\n第二行有軟件").found[0].line === 2 && check("第一行\n第二行有軟件").found[0].column === 5, "places are right");
expect(fix("😀軟件😀") === "😀軟體😀", "emoji stay whole");

const rows = readFileSync(join(root, "skills/taiwan-wording/data/terms.tsv"), "utf8").trim().split("\n").slice(1).map(l => l.split("\t"));
expect(new Set(rows.map(r => r[0])).size === rows.length, "no term is listed twice");
for (const [word, taiwan, kind, keep] of rows) {
  expect(["fix", "pick", "look"].includes(kind) && word !== taiwan, `${word} has a kind and a change`);
  if (kind === "fix") expect(!check(taiwan).found.some(f => f.kind === "fix"), `${word} → ${taiwan} needs no second change`, JSON.stringify(check(taiwan).found.map(f => f.from + f.to)));
  for (const phrase of keep ? keep.split("|") : []) expect(!check(phrase).found.some(f => f.from === word), `${phrase} keeps ${word}`);
}

for (const [from, to] of [["scripts/core.mjs", "core.mjs"], ["data/terms.tsv", "terms.tsv"], ["data/chars.tsv", "chars.tsv"]]) expect(readFileSync(join(root, "skills/taiwan-wording", from), "utf8") === readFileSync(join(root, "docs", to), "utf8"), `docs/${to} is up to date. Run node tools/make-docs.mjs`);

const temp = mkdtempSync(join(tmpdir(), "taiwan-wording-test-")), tool = join(root, "skills/taiwan-wording/scripts/check.mjs");
writeFileSync(join(temp, "a.txt"), "這個軟件很好\n");
let code = 0;
try { execFileSync(process.execPath, [tool, join(temp, "a.txt"), "--fix", join(temp, "b.txt")], { stdio: "pipe" }); } catch (e) { code = e.status; }
expect(code === 1 && readFileSync(join(temp, "b.txt"), "utf8") === "這個軟體很好\n" && readFileSync(join(temp, "a.txt"), "utf8") === "這個軟件很好\n", "--fix writes a new file and keeps the old one");
rmSync(temp, { recursive: true, force: true });
console.log(failed ? `\n${failed} of ${count} failed.` : `All ${count} checks passed.`);
process.exit(failed ? 1 : 0);
