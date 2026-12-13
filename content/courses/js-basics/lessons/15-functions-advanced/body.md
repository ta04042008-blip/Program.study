## デフォルト引数

引数に `= 値` を書いておくと、呼び出すときにその引数が **省略された場合** に使われる値を決められます。これを **デフォルト引数** と呼びます。

```js
function price(amount, taxRate = 1.1) {
  return Math.round(amount * taxRate);
}

console.log(price(1000));      // 1100（taxRate は 1.1）
console.log(price(1000, 1.08)); // 1080（渡した値が使われる）
```

## 関数も「値」

JavaScript では、関数も数値や文字列と同じように **値** として扱えます。変数に入れたり、配列に入れたりできます。

```js
const double = function (n) {
  return n * 2;
};
const triple = (n) => n * 3;

console.log(double(4)); // 8
console.log(triple(4)); // 12
```

## 関数を引数として渡す：コールバック

関数は、ほかの関数の **引数** としても渡せます。受け取った側は、好きなタイミングでその関数を呼び出せます。このように渡す関数を **コールバック関数** と呼びます。

```js
function repeat(times, action) {
  for (let i = 1; i <= times; i++) {
    action(i); // 受け取った関数を呼び出す
  }
}

repeat(3, (n) => {
  console.log(`${n}回目`);
});
// 1回目
// 2回目
// 3回目
```

これまで使ってきた `map` や `filter` も、コールバック関数を受け取る関数です。

```js
const isAdult = (age) => age >= 18;
console.log([12, 20, 35].filter(isAdult)); // [20, 35]
```

> 「何をするか」を関数として外から渡せるので、同じ処理の流れ（繰り返し方など）を、いろいろな目的に使い回せるようになります。
