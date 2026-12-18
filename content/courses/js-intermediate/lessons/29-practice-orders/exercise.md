注文を集計するクラス `OrderStats` を作りましょう。

- `constructor()`：`this.amounts` を空の `Map`、`this.count` を `0` にする
- `add(order)`：注文 `{ item, qty, price }` を足す。`qty` が 1 以上の整数でなければ `new Error("数量は 1 以上の整数にしてください")` を投げる（何も足さない）。そうでなければ `item` の売り上げに `qty * price` を足し、`count` を 1 増やす
- `amountOf(item)`：`item` の売り上げ。注文がなければ `0`
