## 配列とは

**配列** は、複数の値を順番に並べてまとめたものです。`[ ]` の中に `,` で区切って書きます。

```js
const fruits = ["りんご", "みかん", "ぶどう"];
console.log(fruits[0]);     // りんご（番号は 0 から始まる）
console.log(fruits.length); // 3（要素の数）
```

## 要素を追加する：push

```js
const numbers = [];
numbers.push(10);
numbers.push(20);
console.log(numbers); // [10, 20]
```

> `const` で作った配列でも、`push` で中身を追加することはできます。変えられないのは「別の配列を代入すること」です。

## for...of で全要素を順に処理する

```js
const scores = [70, 85, 92];
let total = 0;
for (const score of scores) {
  total += score;
}
console.log(total); // 247
```

## 条件に合う要素だけを集める

繰り返しと条件分岐を組み合わせると、必要な要素だけを取り出した新しい配列を作れます。

```js
const prices = [100, 450, 980, 30];
const cheap = [];
for (const price of prices) {
  if (price < 500) {
    cheap.push(price);
  }
}
console.log(cheap); // [100, 450, 30]
```
