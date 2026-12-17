表（2 次元配列）を表すクラス `Grid` を、ジェネレータで `for...of` で回せるようにしましょう。

- `constructor(rows)`：`rows`（配列の配列）を `this.rows` に入れる
- `*[Symbol.iterator]()`：表のマスの値を、上の行から順に、各行は左から順に `yield` する
- メソッド `count(value)`：`for...of` で自分自身（`this`）を回し、`value` と等しいマスの数を返す
