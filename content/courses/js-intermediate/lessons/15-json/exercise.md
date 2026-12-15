やることの一覧（オブジェクトの配列）を保存・復元する 2 つの関数を作りましょう。

- `saveTasks(tasks)`：`tasks` を JSON の文字列にして返す
- `loadTasks(text)`：JSON の文字列 `text` を配列に戻して返す。ただし次のときは空の配列 `[]` を返す
  - `text` が `null` か空の文字列（まだ何も保存されていない）
  - `text` が正しい JSON ではない（`JSON.parse` がエラーを投げる）
  - 戻した値が配列ではない（`Array.isArray` で調べる）
