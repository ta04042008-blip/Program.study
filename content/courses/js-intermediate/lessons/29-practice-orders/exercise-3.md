`OrderStats`（`add` と `amountOf` は用意してあります）に、売り上げの多い商品から `n` 件を返すメソッド `top(n)` を足しましょう。

- 戻り値は `{ item, amount }` の配列。売り上げの多い順、同じなら商品名の順（`a.item < b.item` なら前）
- 商品が `n` 件より少なければ、あるだけ返す
- `collectOrders` などは用意してあります
