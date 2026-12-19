集計表の 1 行を作る関数 `formatRow(name, amount, total, width)` を作りましょう。

- `商品名 + 空白 + " | " + 金額 + " 円 | " + 割合` の形の文字列を返す
- 商品名の後ろに空白を足して、文字数（スプレッドで数えた数）を `width` にそろえる。すでに `width` 以上なら空白は足さない
- 金額は `toLocaleString("ja-JP")` でカンマ区切り
- 割合は `amount / total` を `Intl.NumberFormat` のパーセント（小数 1 けたまで）で表示。`total` が `0` なら `"-"`
- 例：`formatRow("りんご🍎", 2100, 7700, 6)` → `"りんご🍎   | 2,100 円 | 27.3%"`
