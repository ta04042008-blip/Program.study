`GradeBook`（`ranking()` まで用意してあります）の順位を、桁をそろえた表にする関数 `formatRanking(book)` を作りましょう。戻り値は文字列の配列です。

- 順位の行：`順位 + ". "` に、名前を `padEnd(8)`、合計点を `String(...)` にして `padStart(5)` したものをつなぐ（例：`"1. Ren       155"`）。順位は `ranking()` の並びで 1 から
- 最後に平均の行：`"AVERAGE".padEnd(11)` と、合計点の平均を `toFixed(1)` して `padStart(5)` したもの
- 記録がなければ空の配列
