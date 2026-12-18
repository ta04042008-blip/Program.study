2 つの文字列 `a` と `b` の編集距離（1 文字の追加・削除・置きかえで、a を b にする最少の回数）を返す関数 `editDistance(a, b)` を作りましょう。

- `(a.length + 1)` 行 `(b.length + 1)` 列の表 `table` を作る
- `table[i][0] = i`、`table[0][j] = j`
- それ以外のマスは、`table[i - 1][j] + 1`・`table[i][j - 1] + 1`・`table[i - 1][j - 1] + cost` のうち最小（`cost` は `a[i - 1]` と `b[j - 1]` が同じなら 0、違えば 1）
- 答えは `table[a.length][b.length]`
