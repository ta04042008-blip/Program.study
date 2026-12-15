アプリの設定を読み込む関数 `loadSettings(defaults, text)` を作りましょう。`defaults` は初期設定のオブジェクト、`text` は保存されている設定の JSON の文字列です。

- `text` を `JSON.parse` で読み、`defaults` に **上書き** した新しいオブジェクトを返す（`{ ...defaults, ...読んだ設定 }`）
- 読んだ値がオブジェクトでない（`null`・配列・数など）か、`text` が正しい JSON でないときは、`defaults` のコピー（`{ ...defaults }`）を返す
- `defaults` は変更しない
