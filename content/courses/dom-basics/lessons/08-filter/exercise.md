検索欄 `#search` に文字を入力するたびに、一覧 `#items` の `li` を絞り込みましょう。

- `input` イベントで処理する
- 入力の前後の空白は取り除く（`trim`）
- 入力した文字を含まない `li` は `hidden` を `true`、含む `li` は `false` にする
- 英字の大文字と小文字は区別しない（`toLowerCase`）
