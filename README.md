# Taiwan Wording

[中文說明](README.zh-TW.md) | **[Paste a text and try it](https://shiangchian.github.io/taiwan-wording/)**

Make Chinese text read as if a person in Taiwan wrote it, without breaking what is already right.

![A text with corrections in red](docs/share.png)

It finds Mainland terms, Simplified characters, leftovers of automatic conversion such as 以后 and 關系, half-width punctuation, and phrasing that sounds machine-made. The website works alone. The plugin lets your assistant rewrite whole sentences and then check its own work.

## Install

You need [Node.js](https://nodejs.org) 18 or later.

**Claude Code**

```
claude plugin marketplace add shiangchian/taiwan-wording
claude plugin install taiwan-wording@taiwan-wording
```

**ChatGPT Codex**

```
codex plugin marketplace add shiangchian/taiwan-wording
codex plugin add taiwan-wording@taiwan-wording
```

**Gemini CLI**

```
gemini extensions install https://github.com/shiangchian/taiwan-wording
```

**Any other assistant that reads skills:** copy the folder `skills/taiwan-wording` into its skills folder.

Then say: "Make this sound like Taiwan", or 「把這篇改成台灣人的說法，不要像 AI 寫的」.

## Why it does not break good text

A plain find and replace turns the bookshop 博客來 into 部落格來. The list here has more than 500 terms and remembers where a word must stay:

| Changed | Left alone |
| --- | --- |
| 空氣質量 → 空氣品質 | 質量守恆 |
| 個人博客 → 個人部落格 | 博客來 |
| 升級內存 → 升級記憶體 | 公司內存在的問題 |
| 初中生 → 國中生 | 當初中獎的人 |

Each find is one of three kinds: `fix` is always wrong in Taiwan, `pick` needs a choice, and `look` may be right.

**How well it does.** On 748 lines of Taiwanese interface text that were not used to build the list, it marked two places as wrong. Both were 剪貼板, which should be 剪貼簿. Interface text is short and simple. Other writing will show more gaps, so please [report them](https://github.com/shiangchian/taiwan-wording/issues).

## Use it alone

```
node skills/taiwan-wording/scripts/check.mjs draft.txt
node skills/taiwan-wording/scripts/check.mjs draft.txt --fix fixed.txt
```

`--fix` writes a new file with every `fix` changed. Your file stays as it is.

## Add a word

Add a line to `skills/taiwan-wording/data/terms.tsv`: the word, the Taiwan word, the kind, and the phrases to leave alone. Then run `node tools/make-docs.mjs` and `node test/run.mjs`.

The plugin and the website run on your device and send nothing anywhere. See [PRIVACY.md](PRIVACY.md).

MIT license. The table of Simplified characters comes from [OpenCC](https://github.com/BYVoid/OpenCC), under the [Apache License 2.0](skills/taiwan-wording/data/OPENCC-LICENSE.txt).
