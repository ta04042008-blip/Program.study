## 文字列を数値に変換する

フォームなどから受け取った値は、数字に見えても **文字列** です。`Number()` で数値に変換できます。

```js
console.log(Number("42") + 1);  // 43
console.log(Number("abc"));     // NaN
console.log(Number("3.5"));     // 3.5
```

数値に変換できないときは **NaN**（Not a Number）になります。整数かどうかは `Number.isInteger()` で確かめられます（NaN や小数なら false）。

```js
console.log(Number.isInteger(42));   // true
console.log(Number.isInteger(3.5));  // false
console.log(Number.isInteger(NaN));  // false
```

## throw：エラーを発生させる

関数に正しくない値が渡されたとき、そのまま計算を続けると、おかしな結果が気づかれないまま広がってしまいます。`throw` を使うと、自分で **エラーを発生させて** 処理を止められます。

```js
function divide(a, b) {
  if (b === 0) {
    throw new Error("0 では割れません");
  }
  return a / b;
}

console.log(divide(10, 2)); // 5
divide(1, 0);               // エラー：0 では割れません
```

`new Error("メッセージ")` でエラーを作り、`throw` で投げます。エラーが投げられると、その関数の残りの処理は実行されません。

## try...catch：エラーを受け止める

エラーが起きても処理を続けたいときは、`try...catch` で受け止めます。

```js
try {
  console.log(divide(1, 0));
  console.log("ここは実行されない");
} catch (e) {
  console.log("エラー：" + e.message); // エラー：0 では割れません
}
console.log("プログラムは続く");
```

- `try { }` の中でエラーが発生すると、すぐに `catch { }` に移ります。
- `catch (e)` の `e` には投げられたエラーが入り、`e.message` でメッセージを読めます。
- エラーが発生しなければ、`catch` の中は実行されません。

> エラーを catch で受け止めたら、何もせずに無視するのではなく、代わりの値を使う・利用者にメッセージを表示するなど、きちんと対応しましょう。
