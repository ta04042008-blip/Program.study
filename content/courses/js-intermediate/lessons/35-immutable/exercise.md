オブジェクトを、中のオブジェクトや配列までまとめて変更できなくする関数 `deepFreeze(obj)` を作りましょう。

- `Object.freeze(obj)` で `obj` をこおらせる
- `Object.keys(obj)` で各プロパティを見て、値がオブジェクトか配列（`typeof` が `"object"` で `null` でない）なら、それも `deepFreeze` する（再帰）
- こおらせた `obj` を返す
