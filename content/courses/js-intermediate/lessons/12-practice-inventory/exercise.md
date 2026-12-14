在庫を管理するクラス `Inventory` を作りましょう（`InventoryError` は用意してあります）。

- `constructor()`：在庫を入れる `Map` を `this.items` に用意する
- `add(name, count)`：`name` の在庫を `count` 個増やす（はじめての商品なら `count` 個にする）
  - `count` が 1 以上の整数でなければ `new InventoryError("数量は 1 以上の整数にしてください")` を投げ、在庫は変えない
- `count(name)`：`name` の在庫数を返す。ない商品は `0`
