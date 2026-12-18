値の深いコピーを作る関数 `deepCopy(value)` を、JSON を使わずに、再帰で作りましょう。

- `value` が配列なら、要素を 1 つずつ `deepCopy` した新しい配列を返す（`Array.isArray` で調べる）
- `value` が `null` でないオブジェクトなら、プロパティを 1 つずつ `deepCopy` した新しいオブジェクトを返す
- それ以外（数・文字列・真偽値・`null`・`undefined`・関数など）は、そのまま返す
