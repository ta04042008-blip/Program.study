入力のオブジェクト `input` と番号 `id` を受け取り、新しいタスクを返す関数 `createTask(input, id)` を作りましょう。

- 引数の位置で分割代入し、`title` と `priority` を取り出します。`priority` がないときは `"normal"` にします。
- `title` の前後の空白は取り除きます（`trim`）。空白を除いて空になったら `throw new Error("タイトルが空です")` を投げます。
- 返すタスクは `{ id, title, priority, done: false }` です（省略記法で書けます）。
