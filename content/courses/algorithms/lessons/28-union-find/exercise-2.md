`n` 人（0〜n−1 番）と、友だちの組の配列 `pairs`（各要素は `[a, b]`）から、グループの数を返す関数 `countGroups(n, pairs)` を作りましょう。

- `parent` を `[0, 1, …, n − 1]` で作り、`pairs` の組ごとに `union` する
- 最後に、代表（`find(parent, i) === i`）の人数を数える
- 前の演習の `find` と `union` は用意してあります
