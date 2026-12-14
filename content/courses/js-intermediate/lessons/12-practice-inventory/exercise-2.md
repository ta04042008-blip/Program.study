在庫不足を表す `StockError` と、`Inventory` の出荷のメソッド `remove` を作りましょう（`InventoryError` と演習 1 の `Inventory` は用意してあります）。

**StockError**（`InventoryError` を受け継ぐ）

- `new StockError(name, needed, stock)` で作る
- メッセージは `name + "の在庫が足りません（必要 " + needed + "・在庫 " + stock + "）"`
- `name` プロパティは `"StockError"`、さらに `item`（商品名）・`needed`・`stock` を持つ

**remove(name, count)**

- `count` が 1 以上の整数でなければ、`add` と同じ `InventoryError` を投げる
- 在庫が足りなければ `new StockError(name, count, 今の在庫数)` を投げ、在庫は変えない
- 在庫を `count` 個減らす。0 個になったら、その商品を `items` から取り除く（`delete`）
