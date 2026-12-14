## Math オブジェクト

JavaScript には、計算に便利な機能をまとめた `Math` が用意されています。`Math.機能名( )` の形で使います。

## 小数を整数にする

```js
console.log(Math.round(2.5)); // 3（四捨五入）
console.log(Math.round(2.4)); // 2
console.log(Math.floor(2.9)); // 2（切り捨て）
console.log(Math.ceil(2.1));  // 3（切り上げ）
```

## 大きい方・小さい方を選ぶ

```js
console.log(Math.max(3, 8, 5)); // 8（いちばん大きい値）
console.log(Math.min(3, 8, 5)); // 3（いちばん小さい値）
```

`Math.max(値, 0)` と書くと「0 より小さくならない」ようにでき、`Math.min(値, 100)` と書くと「100 より大きくならない」ようにできます。

## 乱数を作る：Math.random

`Math.random()` は、呼び出すたびに **0 以上 1 未満** のランダムな小数（**乱数**）を返します。整数の乱数がほしいときは、掛け算と `Math.floor` を組み合わせます。

```js
const r = Math.random();                    // 例：0.7231…
const zeroToNine = Math.floor(r * 10);      // 0〜9 の整数
const oneToTen = Math.floor(r * 10) + 1;    // 1〜10 の整数
console.log(zeroToNine, oneToTen);
```

> `Math.floor(Math.random() * N)` で 0〜N-1 の整数が作れる、と覚えておきましょう。1 から始めたいときは最後に 1 を足します。

## 小数点以下の桁数をそろえる：toFixed

`toFixed(桁数)` を使うと、小数点以下の桁数をそろえた **文字列** を作れます（端数は四捨五入されます）。

```js
const sum = 0.1 + 0.2;
console.log(sum);              // 0.30000000000000004（小数の計算誤差）
console.log(sum.toFixed(2));   // 0.30（文字列）
console.log((2 / 3).toFixed(2)); // 0.67（文字列）
```

> `toFixed` の結果は文字列です。表示するときに使い、計算には元の数値か `Math.round` を使いましょう。
