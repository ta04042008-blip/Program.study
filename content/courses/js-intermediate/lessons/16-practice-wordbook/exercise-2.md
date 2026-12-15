単語帳を保存・復元できるようにしましょう。

- `save()`（`WordBook` のメソッド）：登録した順に `{ word, meaning }` のオブジェクトを並べた配列を作り、JSON の文字列にして返す
- `loadWordBook(text)`：`save()` で作った文字列から、新しい `WordBook` を作って返す
  - `text` が正しい JSON でないとき、または配列でないときは `new WordBookError("保存データが壊れています")` を投げる
  - 配列の 1 つずつを `add` で登録する（中身がおかしければ、`add` の `WordBookError` がそのまま投げられる）
