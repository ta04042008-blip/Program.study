演習 1 の `parseAge` は、正しくない値を受け取るとエラーを投げます（下のコードにすでに書いてあります）。

これを使って、年齢を読み取れたらその値を、エラーになったら代わりに `defaultAge` を返す関数 `ageOrDefault(text, defaultAge)` を、`try...catch` を使って作りましょう。

- 例：`ageOrDefault("20", 0)` → `20`、`ageOrDefault("abc", 0)` → `0`
- `ageOrDefault` の外にエラーが漏れないようにします。
