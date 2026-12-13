点数の配列 `scores` を受け取り、次の 3 つをまとめたオブジェクトを返す関数 `summarize(scores)` を作りましょう。

- `allPassed`：すべての点数が 60 点以上なら `true`（`every` を使う）
- `anyPerfect`：100 点が 1 つでもあれば `true`（`some` を使う）
- `firstFail`：60 点未満の最初の点数。なければ `null`（`find` を使う。見つからないときの `undefined` は `null` に直す）
