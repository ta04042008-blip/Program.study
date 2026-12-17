`from` から 1 ずつ減って `0` まで数えるクラス `Countdown` を作り、`for...of` で回せるようにしましょう。**ジェネレータを使わずに**、`next()` を自分で書きます。

- `constructor(from)`：`this.from = from` とする
- `[Symbol.iterator]()`：`next()` を持つオブジェクトを返す
  - `next()` は `from`, `from - 1`, …, `0` を順に `{ value, done: false }` で返し、そのあとは `{ value: undefined, done: true }` を返す
- 同じ `Countdown` を何度回しても、毎回 `from` から数える
