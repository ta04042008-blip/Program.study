小さい順に並んだ数の配列 `sorted` と、調べたい数の配列 `queries` を受け取り、`queries` の数のうち **`sorted` の中にあるものがいくつか** を返す関数 `countFound(sorted, queries)` を作りましょう。

- `sorted` も `queries` も 10 万個になることもある
- 1 つずつ前から探すと時間切れになるので、`sorted` が並んでいることを使う
