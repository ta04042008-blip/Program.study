## 探す：find と findIndex

`find` は、渡した関数が `true` を返す **最初の要素** を返します。見つからなければ `undefined` です。`findIndex` は、その要素の番号を返します（見つからなければ `-1`）。

```js
const users = [
  { name: "Aki", age: 15 },
  { name: "Ken", age: 22 },
  { name: "Mio", age: 30 }
];
const adult = users.find((u) => u.age >= 20);
console.log(adult.name); // Ken
console.log(users.findIndex((u) => u.name === "Mio")); // 2
console.log(users.find((u) => u.age > 100)); // undefined
```

`filter` は条件に合う要素を **すべて** 集めた配列を返すのに対して、`find` は **最初の 1 つ** だけを返します。

## 確かめる：some と every

- `some`：条件に合う要素が **1 つでもあれば** `true`
- `every`：**すべての** 要素が条件に合えば `true`

```js
const scores = [72, 95, 58];
console.log(scores.some((s) => s < 60)); // true（58 がある）
console.log(scores.every((s) => s >= 50)); // true
console.log(scores.every((s) => s >= 60)); // false
```

## 並べ替える：sort と比較関数

`sort` は配列を並べ替えます。ただし、何も渡さないと **文字列として** 比べるので、数値の並べ替えでは思わぬ結果になります。

```js
const nums = [10, 9, 1, 25];
console.log([...nums].sort()); // [1, 10, 25, 9]（文字として比べている）
console.log([...nums].sort((a, b) => a - b)); // [1, 9, 10, 25]
console.log([...nums].sort((a, b) => b - a)); // [25, 10, 9, 1]
```

`sort` に渡す関数（**比較関数**）は、2 つの要素 `a` と `b` を受け取り、`a` を前にしたいなら負の数、後ろにしたいなら正の数を返します。`a - b` なら小さい順、`b - a` なら大きい順です。

> `sort` は **元の配列そのもの** を並べ替えます。元の順番を残したいときは、`[...nums].sort(...)` のようにコピーしてから並べ替えましょう。

オブジェクトの配列も、比べたいプロパティを使えば並べ替えられます。

```js
const items = [
  { name: "ペン", price: 120 },
  { name: "ノート", price: 90 },
  { name: "ファイル", price: 200 }
];
const cheap = [...items].sort((a, b) => a.price - b.price);
console.log(cheap.map((i) => i.name)); // ["ノート", "ペン", "ファイル"]
```

## オブジェクトを配列にする：Object.keys / values / entries

オブジェクトのプロパティを順に処理したいときは、配列に変換すると、これまでの配列メソッドが使えます。

```js
const stock = { apple: 3, banana: 5 };
console.log(Object.keys(stock)); // ["apple", "banana"]
console.log(Object.values(stock)); // [3, 5]
console.log(Object.entries(stock)); // [["apple", 3], ["banana", 5]]

for (const [name, count] of Object.entries(stock)) {
  console.log(name + " は " + count + " 個");
}
```

`Object.entries` は `[名前, 値]` の組の配列を返すので、分割代入と組み合わせると読みやすく書けます。
