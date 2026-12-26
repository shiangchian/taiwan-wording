---
name: taiwan-wording
description: Makes Chinese text read as if a person in Taiwan wrote it. Finds Mainland terms, Simplified characters, conversion leftovers such as 以后 or 關系, wrong punctuation and stiff AI phrasing, and changes only what is really wrong. Use for "改成台灣用語", "台灣人的說法", "這篇像 AI 寫的", "簡體轉繁體", "校稿", zh-TW localization, or before handing over any Traditional Chinese text meant for readers in Taiwan.
license: MIT
compatibility: Needs Node.js 18 or later. Without a shell, follow "No shell" at the end.
---

# Taiwan wording

Give back text that a reader in Taiwan does not notice. Keep the meaning, the facts, the tone and the length. A word that is right in Taiwan stays, even if it looks like a Mainland word.

`scripts/` below is inside this skill's own folder. Use its full path when you run it.

## 1. Look at the text first

Settle quietly: who reads it, and how formal it is. Match that. A chat message stays a chat message.

If the text is in Simplified Chinese, rewrite all of it in Traditional Chinese yourself first, choosing each character by meaning: 头发 is 頭髮, 发现 is 發現. The check then finds what slipped through.

## 2. Check it

```
node scripts/check.mjs draft.txt
```

Use `-` to read from another command, or `--text "一句話"` for one line. Add `--json` for exact places.

| Line | What to do |
| --- | --- |
| `fix` | Always wrong for Taiwan. `--fix new.txt` writes a copy with all of these changed. |
| `pick` | Wrong, but the right word depends on the sentence. Choose from the words shown, or a better one. |
| `look` | May be right. 質量 in physics, 程序 in law and 登錄 for a registry are correct. Read the sentence, then decide. |
| `habit` | A pattern that makes text sound machine-made. Read `references/style.md` and rewrite the sentence if it does nothing. |

Code, links, e-mail addresses and HTML tags are skipped. A term inside 《 》 is shown as `look`, because names of works are not changed.

## 3. Rewrite

Read `references/style.md` once. Then go through the whole text, not only the lines the check found. The list has over 500 terms, and the language has more. Pay attention to:

- Words that exist in both places with another meaning: 土豆 is a peanut in Taiwan, 酒店 is often a hostess club, 窩心 is heartwarming.
- Names of people and places: 川普, 紐西蘭, 雪梨.
- Sentences that carry no information. Cut them.

Do not change direct quotes, names of companies and works, legal text or anything the person marked as fixed. Do not add facts, jokes or slang to sound local. Taiwanese dialect words such as 揪甘心 belong only in texts that already sound like that.

Run the check again. Every `fix` and `pick` that is left must be there for a reason.

## 4. Hand it over

Give the finished text first, whole and ready to paste. Then list the changes that matter in a short table: before, after, and why in a few words. At most ten rows. Group the small ones: "標點 12 處".

If a `look` term could mean two things and the text does not tell, name it and say which meaning you chose.

When the person only asks whether a text is fine, answer that first, then list the problems. Do not rewrite it unasked.

## No shell

When you cannot run commands, read `data/terms.tsv` if you can and check the text by eye. Otherwise work from your own knowledge and `references/style.md`. Say that the text was not checked against the list.
