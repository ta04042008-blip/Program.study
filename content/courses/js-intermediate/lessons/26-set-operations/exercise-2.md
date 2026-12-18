記事のタグを書きかえる前 `before` と後 `after`（どちらも文字列の配列）をくらべて、変わったところを返す関数 `diffTags(before, after)` を作りましょう。

- 戻り値は `{ added, removed }` のオブジェクト
  - `added`：`after` にあって `before` にないタグ（`after` に出てくる順）
  - `removed`：`before` にあって `after` にないタグ（`before` に出てくる順）
- 同じタグが 2 回あっても、結果には 1 つだけ入れる
- `Set` と `has` を使う（大きな配列でも時間切れにならないように）
