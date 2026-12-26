import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { makeChecker } from "./core.mjs";

const DATA = join(dirname(fileURLToPath(import.meta.url)), "../data"), read = name => readFileSync(join(DATA, name), "utf8");
export const { check, fix } = makeChecker(read("terms.tsv"), read("chars.tsv"));

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { fix: { type: "string" }, text: { type: "string" }, json: { type: "boolean", default: false } } });
  if (!positionals[0] && values.text === undefined) { console.error('Usage: node check.mjs <file or -> [--fix <new file>] [--json]\n       node check.mjs --text "要檢查的句子"'); process.exit(2); }
  const source = values.text ?? readFileSync(positionals[0] === "-" ? 0 : resolve(positionals[0]), "utf8"), { found, habits } = check(source);
  if (values.json) console.log(JSON.stringify({ found, habits }, null, 2));
  else {
    const width = { fix: "fix ", pick: "pick", look: "look" }, groups = new Map();
    for (const f of found) { const key = `${f.kind}|${f.from}|${f.to}|${f.why}`; if (!groups.has(key)) groups.set(key, { ...f, places: [] }); groups.get(key).places.push(`${f.line}:${f.column}`); }
    for (const kind of ["fix", "pick", "look"]) for (const g of groups.values()) if (g.kind === kind) console.log(`${width[kind]}  ${g.from} → ${g.to}   ${g.places.slice(0, 6).join(" ")}${g.places.length > 6 ? ` and ${g.places.length - 6} more` : ""}${g.why ? `   (${g.why})` : ""}`);
    for (const h of habits) console.log(`habit ${h.name}   ${h.count} times`);
    const count = kind => found.filter(f => f.kind === kind).length;
    console.log(found.length || habits.length ? `\nfix ${count("fix")}, pick ${count("pick")}, look ${count("look")}, habit ${habits.length}` : "Nothing found.");
  }
  if (values.fix) { writeFileSync(resolve(values.fix), fix(source)); console.log(`Made ${resolve(values.fix)} with every "fix" line changed. "pick", "look" and "habit" lines still need a person or an assistant.`); }
  process.exitCode = found.some(f => f.kind !== "look") ? 1 : 0;
}
