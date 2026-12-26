# 台灣用語校正

[English](README.md) | **[貼上文字馬上試](https://shiangchian.github.io/taiwan-wording/)**

把文章改成台灣人的說法，原本就對的字不會動。

![用紅筆改過的文字](docs/share.png)

它會找出中國用語、簡體字、簡轉繁留下的錯字（像「以后」「關系」）、半形標點，還有讀起來像機器寫的句子。網頁打開就能用。裝成插件的話，AI 會連句子一起改，改完再自己檢查一次。

## 安裝

電腦要先有 [Node.js](https://nodejs.org) 18 以上的版本。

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

**其他讀得懂 skill 的 AI：**把 `skills/taiwan-wording` 資料夾複製到它的 skills 資料夾。

裝好後這樣說：「把這篇改成台灣人的說法，不要像 AI 寫的。」

## 為什麼不會改錯

單純的「尋找和取代」會把博客來改成「部落格來」。這裡的清單有五百多個詞，也記下哪些情況不要動：

| 會改 | 不會動 |
| --- | --- |
| 空氣質量 → 空氣品質 | 質量守恆 |
| 個人博客 → 個人部落格 | 博客來 |
| 升級內存 → 升級記憶體 | 公司內存在的問題 |
| 初中生 → 國中生 | 當初中獎的人 |

找到的字分三種：`fix` 在台灣一定不對，`pick` 要依照句子選字，`look` 可能沒錯，要看意思。

**準不準：**拿 748 句沒看過的台灣版軟體介面文字來考，它標了兩處，都是「剪貼板」（應該是「剪貼簿」）。介面文字又短又簡單，換成別的文章，一定還有漏掉的，歡迎[告訴我](https://github.com/shiangchian/taiwan-wording/issues)。

## 不用 AI 也能用

```
node skills/taiwan-wording/scripts/check.mjs 草稿.txt
node skills/taiwan-wording/scripts/check.mjs 草稿.txt --fix 改好.txt
```

`--fix` 會另外存一個新檔，原本的檔案不會變。

插件和網頁都只在你的裝置上執行，不會把文字傳出去。詳見 [PRIVACY.md](PRIVACY.md)。

MIT 授權。簡繁字表來自 [OpenCC](https://github.com/BYVoid/OpenCC)，採用 [Apache License 2.0](skills/taiwan-wording/data/OPENCC-LICENSE.txt)。
