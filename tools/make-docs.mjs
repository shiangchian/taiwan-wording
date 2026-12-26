import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), skill = join(root, "skills/taiwan-wording");
for (const [from, to] of [["scripts/core.mjs", "core.mjs"], ["data/terms.tsv", "terms.tsv"], ["data/chars.tsv", "chars.tsv"]]) copyFileSync(join(skill, from), join(root, "docs", to));
console.log("docs has the same words and rules as the skill.");
