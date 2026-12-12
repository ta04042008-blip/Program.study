## オブジェクトとは

配列は「順番」で値を管理しましたが、**オブジェクト** は「名前（キー）」で値を管理します。`{ }` の中に `キー: 値` を `,` で区切って書きます。

```js
const book = {
  title: "はじめてのJavaScript",
  price: 1980,
  pages: 240
};
```

`title` や `price` のような、オブジェクトが持つ値のことを **プロパティ** と呼びます。

## プロパティを読む・書き換える

`オブジェクト.キー` の形でプロパティを読み書きできます。

```js
console.log(book.title); // はじめてのJavaScript
book.price = 1500;        // 書き換え
book.author = "山田";     // 新しいプロパティを追加
console.log(book.price);  // 1500
```

> `const` で作ったオブジェクトでも、プロパティの書き換えはできます（配列の `push` と同じ考え方です）。

## オブジェクトの配列

実際のプログラムでは、オブジェクトを配列に入れて使うことがよくあります。

```js
const members = [
  { name: "さくら", age: 20 },
  { name: "たろう", age: 17 }
];

for (const member of members) {
  console.log(`${member.name}は${member.age}歳です`);
}
// さくらは20歳です
// たろうは17歳です
```

繰り返しで1つずつ取り出し、`member.age` のようにプロパティを使って計算や判定ができます。
