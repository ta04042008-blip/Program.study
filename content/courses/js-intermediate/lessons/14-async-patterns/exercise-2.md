Promise `promise` と時間 `ms`（ミリ秒）を受け取り、`promise` が `ms` ミリ秒以内に終われば **その結果** に、間に合わなければ `new Error("時間切れです")` で **失敗** する Promise を返す関数 `withTimeout(promise, ms)` を作りましょう（`delay` は用意してあります）。

- `Promise.race` を使う
- 時間切れ用に、`ms` ミリ秒後に reject する Promise を作って競わせる
- `promise` 自体が失敗したときは、そのエラーで失敗する
