アプリの設定オブジェクト `settings` を受け取り、足りない項目を初期値で補った設定を返す関数 `readSettings(settings)` を作りましょう。

- 返すオブジェクトは `{ volume, theme }` の 2 つのプロパティを持ちます。
- `volume` は `settings.volume`。ないときは `50` にします。ただし `0` は「音を消す」という意味なので、`0` のままにします。
- `theme` は `settings.display.theme`。`display` がないときや `theme` がないときは `"light"` にします。
- `settings` そのものが `undefined` や `null` でも、エラーにせず初期値を返します。
