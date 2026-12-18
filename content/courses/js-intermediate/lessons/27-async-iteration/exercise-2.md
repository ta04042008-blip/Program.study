少しずつ届く数をすべて足す非同期関数 `sumAll(source)` を作りましょう。`source` は非同期ジェネレータなど、`for await...of` で回せるものです。

- `for await (const n of source)` で届いた数を順に足し、合計を返す
- 何も届かなければ `0`
- 前の演習の `wait` と `countdown` は用意してあります
