## 在庫管理の中身を作る

この総合演習では、お店の **在庫管理** の中身を、これまでに学んだ書き方を組み合わせて作ります。

| 使うもの | どこで習ったか |
| --- | --- |
| クラス（`class`・`constructor`・メソッド） | JavaScript 中級 03 |
| 独自のエラー（`extends Error`）・`instanceof` | JavaScript 中級 09 |
| `Map`（商品名 → 個数） | JavaScript 中級 10 |
| クラスの継承（`extends`・`super`） | JavaScript 中級 11 |

## 全体の設計

最初に「どんな部品があり、それぞれ何をするか」を決めておくと、迷わずに書けます。

- `Inventory` クラス：在庫を `Map` で持つ
  - `add(name, count)`：入荷。数量がおかしければ `InventoryError`
  - `count(name)`：在庫数（ないものは 0）
  - `remove(name, count)`：出荷。足りなければ `StockError`
- `InventoryError`：在庫管理のエラー全般
- `StockError`：在庫不足のエラー（`InventoryError` を受け継ぎ、商品名・必要な数・在庫数を持つ）
- `processOrders(inventory, orders)`：注文をまとめて処理し、在庫不足の注文だけを失敗として集める

エラーを親子関係にしておくと、「在庫不足だけ特別に扱う」「在庫管理のエラーはまとめて扱う」のどちらも `instanceof` で書けます。

```js
class InventoryError extends Error {
  constructor(message) {
    super(message);
    this.name = "InventoryError";
  }
}

class StockError extends InventoryError {
  constructor(name) {
    super(name + "の在庫が足りません");
    this.name = "StockError";
  }
}

const e = new StockError("りんご");
console.log(e instanceof StockError);     // true
console.log(e instanceof InventoryError); // true
console.log(e.message);                   // りんごの在庫が足りません
```

## 正しくない値はすぐにエラーにする

数量が `0` や `-3`、`1.5`、`"5"`（文字列）のときにそのまま計算すると、在庫数がおかしな値になり、あとで原因を探すのが大変です。受け取ったところで確かめて、すぐにエラーにしましょう。

```js
function isValidCount(count) {
  return Number.isInteger(count) && count > 0;
}
console.log(isValidCount(3));   // true
console.log(isValidCount(0));   // false
console.log(isValidCount("5")); // false（文字列）
```

## 処理を続けるエラー、止めるエラー

注文をまとめて処理するとき、在庫不足は「よくあること」なので、その注文だけ失敗として記録して次へ進みます。一方、プログラムの誤りによるエラー（たとえば `TypeError`）まで受け止めてしまうと、不具合に気づけません。**想定したエラーだけを受け止め、それ以外は投げ直す** のが基本です。
