const HAN = "\\u3400-\\u9fff\\uf900-\\ufaff", FULL = { ",": "，", ";": "；", ":": "：", "?": "？", "!": "！", "(": "（", ")": "）" };
const HABITS = [
  ["不是……而是……", /不(?:僅僅|只)?是[^。！？\n]{1,30}[，、]?而是/g, 1],
  ["不僅……還／更……", /不僅[^。！？\n]{1,30}[，、]?(?:還|更|也)/g, 2],
  ["總的來說、綜上所述、總而言之", /總的來說|綜上所述|總而言之|總體而言/g, 1],
  ["值得注意的是、需要強調的是", /值得(?:注意|一提|關注)的是|需要(?:強調|注意|指出)的是/g, 1],
  ["在當今……的時代、隨著……的發展", /在(?:當今|如今|這個)[^。，\n]{0,16}(?:時代|社會|世界)|隨著[^。，\n]{1,20}的(?:發展|普及|進步|到來)/g, 1],
  ["進行＋動詞", /進行(?:了)?[\u4e00-\u9fff]{2}/g, 3],
  ["破折號", /——|—/g, 3],
  ["讓我們", /讓我們/g, 1],
  ["至關重要、不可或缺、無疑", /至關重要|不可或缺|無疑/g, 1],
  ["打造、助力、賦能、深耕、引領", /打造|助力|賦能|深耕|引領/g, 3]
];


export function makeChecker(termsText, charsText) {
  const rows = text => text.trimEnd().split("\n").map(l => l.split("\t"));
  const CHARS = new Map(rows(charsText).map(([from, to]) => [from, to.split("/")])), TERMS = new Map();
  const plain = text => [...text].map(c => CHARS.get(c)?.[0] || c).join("");
  for (const [word, taiwan, kind, keep] of rows(termsText).slice(1)) {
    const list = TERMS.get(word[0].toLowerCase()) || [];
    list.push({ word, taiwan, kind, keep: keep ? keep.split("|") : [] });
    TERMS.set(word[0].toLowerCase(), list.sort((a, b) => b.word.length - a.word.length));
  }

  function shielded(text) {
    const spans = [];
    for (const shape of [/```[\s\S]*?(?:```|$)/g, /`[^`\n]+`/g, /https?:\/\/[^\s，。；：！？、（）「」『』]+/g, /[\w.+-]+@[\w-]+\.[\w.]+/g, /<[^<>\n]{1,200}>/g, /\]\([^)\s]+\)/g]) for (const m of text.matchAll(shape)) spans.push([m.index, m.index + m[0].length]);
    return at => spans.some(([from, to]) => at >= from && at < to);
  }

  function check(source) {
    const text = source.replace(/[\ud800-\udbff][\udc00-\udfff]/g, "\u25a1\u25a1"), clear = plain(text), low = clear.toLowerCase(), safe = shielded(text), found = [], names = [];
    for (const m of text.matchAll(/《[^》\n]*》|〈[^〉\n]*〉/g)) names.push([m.index, m.index + m[0].length]);
    const named = at => names.some(([from, to]) => at > from && at < to), used = new Set();
    const kept = (item, at) => item.keep.some(phrase => { const shift = phrase.toLowerCase(); for (let i = shift.indexOf(item.word.toLowerCase()); i >= 0; i = shift.indexOf(item.word.toLowerCase(), i + 1)) if (low.startsWith(shift, at - i)) return true; return false; });

    for (let at = 0; at < low.length; at++) {
      if (safe(at)) continue;
      const item = TERMS.get(low[at])?.find(t => low.startsWith(t.word.toLowerCase(), at) && !kept(t, at) && !(t.taiwan.startsWith(t.word) && clear.startsWith(t.taiwan, at)));
      if (!item) continue;
      const end = at + item.word.length;
      if (/^[a-z]/i.test(item.word) && /[a-z]/i.test(text[at - 1] || "")) continue;
      if (item.word !== item.taiwan) found.push({ at, end, from: text.slice(at, end), to: item.taiwan, kind: named(at) && item.kind === "fix" ? "look" : item.kind, why: named(at) ? "in a title, so it may be a name" : "" });
      for (let i = at; i < end; i++) used.add(i);
      at = end - 1;
    }
    for (let at = 0; at < text.length; at++) {
      const to = CHARS.get(text[at]);
      if (to && !used.has(at) && !safe(at)) found.push({ at, end: at + 1, from: text[at], to: to.join("／"), kind: to.length > 1 ? "pick" : "fix", why: "Simplified character" });
    }
    const mark = (at, end, to, why) => { if (!safe(at)) found.push({ at, end, from: text.slice(at, end), to, kind: "fix", why }); };
    for (const m of text.matchAll(new RegExp(`(?<=[${HAN}」』）])[,;:?!](?=[${HAN}「『（“‘\\s]|$)(?!\\/)`, "gm"))) mark(m.index, m.index + 1, FULL[m[0]], "punctuation");
    for (const m of text.matchAll(new RegExp(`\\(([^()\\n]*[${HAN}][^()\\n]*)\\)`, "g"))) if (!safe(m.index) && text[m.index - 1] !== "]") { mark(m.index, m.index + 1, "（", "punctuation"); mark(m.index + m[0].length - 1, m.index + m[0].length, "）", "punctuation"); }
    for (const m of text.matchAll(new RegExp(`“([^“”\\n]*[${HAN}][^“”\\n]*)”`, "g"))) { mark(m.index, m.index + 1, "「", "punctuation"); mark(m.index + m[0].length - 1, m.index + m[0].length, "」", "punctuation"); }
    for (const m of text.matchAll(new RegExp(`‘([^‘’\\n]*[${HAN}][^‘’\\n]*)’`, "g"))) { mark(m.index, m.index + 1, "『", "punctuation"); mark(m.index + m[0].length - 1, m.index + m[0].length, "』", "punctuation"); }
    found.sort((a, b) => a.at - b.at);
    const starts = [0];
    for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
    for (const f of found) { let line = starts.length - 1; while (starts[line] > f.at) line--; f.line = line + 1; f.column = f.at - starts[line] + 1; }
    const habits = HABITS.map(([name, shape, limit]) => ({ name, count: [...clear.matchAll(shape)].filter(m => !safe(m.index)).length, limit })).filter(h => h.count >= h.limit);
    return { found, habits };
  }
  function fix(source) {
    const { found } = check(source);
    let out = "", at = 0;
    for (const f of found) {
      const clear = f.kind !== "fix" && f.why !== "Simplified character" && [...f.from].every(c => (CHARS.get(c)?.length ?? 1) === 1);
      if ((f.kind !== "fix" && !clear) || f.at < at) continue;
      out += source.slice(at, f.at) + (clear ? plain(f.from) : f.to);
      at = f.end;
    }
    return out + source.slice(at);
  }
  return { check, fix };
}
