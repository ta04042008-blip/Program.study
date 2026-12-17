## forEach：配列の要素ごとに処理する

`配列.forEach(関数)` は、配列の要素を 1 つずつ関数に渡して呼び出します。関数の 2 つ目の引数には、その要素の番号（0 から）が入ります。

```js
const fruits = ["apple", "banana", "cherry"];
fruits.forEach((fruit, i) => {
  console.log(i + ": " + fruit);
});
// 0: apple
// 1: banana
// 2: cherry
```

`for...of` と似ていますが、違いもあります。

| | for...of | forEach |
| --- | --- | --- |
| 番号 | 自分で数える | 2 つ目の引数で受け取れる |
| 途中でやめる（break） | できる | **できない** |
| 戻り値 | ― | いつも `undefined` |

途中で探すのをやめたいときは `for...of` と `break`、全部の要素に同じことをするときは `forEach` が向いています。新しい配列を作りたいときは、`map` や `filter` を使いましょう（`forEach` は何も返しません）。

```js
const result = [1, 2, 3].forEach((n) => n * 2);
console.log(result); // undefined
```

## Array.from：長さを決めて配列を作る

`Array.from({ length: 個数 }, 関数)` は、指定した個数の要素を持つ配列を作ります。要素は、関数の戻り値になります。関数の 2 つ目の引数は番号です。

```js
const squares = Array.from({ length: 5 }, (_, i) => i * i);
console.log(squares); // [0, 1, 4, 9, 16]
```

1 つ目の引数を使わないときは、`_` のような名前にしておくのがよくある書き方です。

## fill：同じ値でうめる

`配列.fill(値)` は、配列の要素をすべて同じ値に書きかえます（元の配列が変わります）。

```js
const seats = ["A", "B", "C"];
seats.fill("空き");
console.log(seats); // ["空き", "空き", "空き"]
```

ただし、配列やオブジェクトで `fill` すると、**すべての要素が同じ 1 つの配列** を指してしまいます。

```js
const bad = Array.from({ length: 2 }).fill([]);
bad[0].push("x");
console.log(bad); // [["x"], ["x"]]
```

行ごとに別の配列を作りたいときは、`Array.from` の関数で毎回新しい配列を作ります。

```js
const good = Array.from({ length: 2 }, () => []);
good[0].push("x");
console.log(good); // [["x"], []]
```

## flat：入れ子の配列を平らにする

`配列.flat()` は、配列の中の配列を 1 段ほどいて、1 つの配列にした新しい配列を返します。

```js
console.log([[1, 2], [3], []].flat()); // [1, 2, 3]
```

2 次元の配列（表やマス目）の全部の要素を調べるときに便利です。
