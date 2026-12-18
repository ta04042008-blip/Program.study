少しずつ届く注文を集計する非同期関数 `collectOrders(source)` を作りましょう。`source` は注文を 1 件ずつ渡す非同期ジェネレータなどです。

- 新しい `OrderStats`（前の演習のもの。用意してあります）を作り、`for await...of` で届いた注文を `add` する
- `add` がエラーを投げた注文は飛ばし、飛ばした件数を数える
- 戻り値は `{ stats, skipped }`（集計した `OrderStats` と、飛ばした件数）
