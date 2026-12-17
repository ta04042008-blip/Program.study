商品の配列からレシートの行を作る関数 `receipt(items)` を作りましょう。`items` の各要素は `{ name, price, qty }`（商品名・単価・個数）です。戻り値は文字列の配列です。

- 商品ごとに 1 行：商品名を `padEnd(10)`、小計（`price * qty`）を `String(...)` にして `padStart(6)` でつなぐ
- 続けて区切り線 `"-".repeat(16)`
- 最後に合計の行：`"TOTAL".padEnd(10)` と、合計を `padStart(6)` したもの

例：`receipt([{ name: "Coffee", price: 350, qty: 2 }])` は `["Coffee       700", "----------------", "TOTAL        700"]`
