商品 ID の配列 `ids` を受け取り、すべての商品の **合計金額** を返す async 関数 `totalPrice(ids)` を作りましょう。

- 値段は、用意されている async 関数 `getPrice(id)` を `await` して 1 つずつ受け取ります（少し時間がかかります）。
- `getPrice` は、知らない ID だとエラーになります（reject）。そのときは `try...catch` で受け止めて、`null` を返します。
- `ids` が空なら `0` を返します。
