## 関数とは

**関数** は、いくつかの処理をひとまとめにして名前をつけたものです。一度作れば何度でも呼び出せます。

```js
function sayHello() {
  console.log("こんにちは！");
}

sayHello(); // こんにちは！
sayHello(); // こんにちは！
```

## 引数：関数に値を渡す

関数名のあとの `( )` に **引数** を書くと、呼び出すときに値を渡せます。

```js
function sayHelloTo(name) {
  console.log(`こんにちは、${name}さん！`);
}

sayHelloTo("さくら"); // こんにちは、さくらさん！
```

## 戻り値：結果を返す

`return` を使うと、関数の計算結果を呼び出し元に返せます。これを **戻り値** と呼びます。

```js
function add(a, b) {
  return a + b;
}

const result = add(2, 3);
console.log(result); // 5
```

> `console.log` は画面に表示するだけで、値を返しません。ほかの場所で結果を使いたいときは `return` を使いましょう。
