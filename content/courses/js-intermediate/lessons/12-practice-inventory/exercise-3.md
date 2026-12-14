注文をまとめて処理する関数 `processOrders(inventory, orders)` を作りましょう。`orders` は `{ name, count }` の配列です（`Inventory`・`InventoryError`・`StockError` は用意してあります）。

- 注文を順に `inventory.remove(name, count)` で処理する
- 成功した注文の商品名を `done` に、`StockError` になった注文のメッセージを `failed` に、順に入れる
- `StockError` 以外のエラーは、そのまま投げ直す
- `{ done: [...], failed: [...] }` を返す
