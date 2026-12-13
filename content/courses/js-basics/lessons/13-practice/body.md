## これまでのふりかえり

ここまでで、プログラムを作るための基本の道具がそろいました。

- 値を入れる **変数**、まとめる **配列** と **オブジェクト**
- 処理をまとめる **関数**、結果を返す `return`
- 場合分けの `if`、繰り返しの `for` / `while`
- 配列メソッド `map` / `filter` / `reduce`
- 正しくない値を知らせる `throw`、受け止める `try...catch`

この総合演習では、これらを組み合わせて小さな **在庫管理プログラム** を作ります。

## 問題を小さく分ける

いきなり全部を書こうとすると、どこで間違えたのかわからなくなります。まずは日本語で手順を書き出してみましょう。

1. 何を受け取る？（引数）
2. 何を返す？（戻り値）
3. 途中でどんな手順が必要？

たとえば「在庫が少ない商品の名前一覧」なら、「在庫が少ない商品だけ選ぶ」→「名前だけ取り出す」の2段階に分けられます。

```js
const items = [
  { name: "ノート", price: 150, stock: 12 },
  { name: "ペン", price: 100, stock: 3 }
];

const few = items.filter((item) => item.stock < 5); // 1. 選ぶ
const names = few.map((item) => item.name);         // 2. 名前だけにする
console.log(names); // ["ペン"]
```

## console.log でデバッグする

思ったとおりに動かないときは、途中の値を `console.log` で表示して確かめます。プログラムの誤り（**バグ**）を見つけて直す作業を **デバッグ** と呼びます。

```js
let total = 0;
for (const item of items) {
  console.log(item.name, item.price * item.stock); // 途中経過を確認
  total += item.price * item.stock;
}
console.log(total); // 2100
```

> 確認が終わったら、不要になった `console.log` は消しておきましょう。

## 元のデータを書き換えない

配列やオブジェクトを関数に渡すと、関数の中と外で **同じもの** を指します。関数の中で `items[0].stock = 0` のように書き換えると、呼び出し元のデータまで変わってしまいます。

変更した結果がほしいときは、`map` などで **新しい配列とオブジェクトを作って返す** と安全です。

```js
const discounted = items.map((item) => {
  return { name: item.name, price: item.price - 10, stock: item.stock };
});
console.log(items[0].price);      // 150（元のまま）
console.log(discounted[0].price); // 140
```

> アロー関数の `=>` のあとを `{ }` で囲むと、ふつうの関数と同じように複数行の処理を書けます。このときは結果を `return` で返す必要があります。
