タスクをまとめて管理するクラス `TaskList` を作りましょう。演習 1 の `createTask` は、初期コードに用意してあります。

- `new TaskList()` で、空の配列 `tasks` と、次に使う番号 `nextId`（最初は `1`）を持つインスタンスを作ります。
- `add(input)` は `createTask(input, this.nextId)` でタスクを作って `tasks` に加え、`nextId` を 1 増やし、作ったタスクを返します。
- `complete(id)` は番号が `id` のタスクを `find` で探して `done` を `true` にします。見つからなければ `throw new Error("タスクが見つかりません")` を投げます。
- `remaining()` は、まだ完了していないタスクだけを、**優先度の高い順**（`high` → `normal` → `low`）、同じ優先度なら番号の小さい順に並べた **新しい配列** で返します。`tasks` の順番は変えないこと。
