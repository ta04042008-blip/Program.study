入力のまちがいを表すエラー `ValidationError` を作り、それを使って年齢の入力を確かめる関数 `parseAge(text)` を作りましょう。

**ValidationError**

- `Error` を受け継ぐ（`extends Error`）
- `new ValidationError(message, field)` で作り、`message` は `e.message`、`field`（どの入力欄のまちがいか）は `e.field` で読める
- `e.name` は `"ValidationError"`

**parseAge(text)**

- `text` を数値に変換し、0 以上 150 以下の整数ならその数値を返す
- 空（空白だけを含む）なら `new ValidationError("年齢を入力してください", "age")` を投げる
- 整数でなければ `new ValidationError("年齢は整数で入力してください", "age")` を投げる
- 範囲外なら `new ValidationError("年齢は 0 〜 150 で入力してください", "age")` を投げる
