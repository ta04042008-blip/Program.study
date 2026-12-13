`ms` ミリ秒待ってから `value` を結果として返す Promise を作る関数 `delay(ms, value)` を作りましょう。

- `new Promise((resolve) => { ... })` の中で `setTimeout` を使い、`ms` ミリ秒後に `resolve(value)` を呼びます。
- 呼び出してすぐではなく、**指定した時間が経ってから** 結果が出るようにします。
