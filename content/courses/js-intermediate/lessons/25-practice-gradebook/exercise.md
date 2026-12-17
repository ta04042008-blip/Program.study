点数を記録するクラス `GradeBook` を作りましょう。

- `constructor()`：`this.records` を空の配列にする
- `add(name, subject, score)`：`{ name, subject, score }` を `this.records` に追加する。`score` が 0 以上 100 以下の整数でなければ `new Error("点数は 0〜100 の整数にしてください")` を投げる（追加しない）
- `average(subject)`：その科目の点数の平均を返す。その科目の記録がなければ `null`
