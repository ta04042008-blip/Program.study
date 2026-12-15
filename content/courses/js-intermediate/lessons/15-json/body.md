## データを文字列にして保存する

ブラウザの保存場所（localStorage）やファイル、ネットワークでは、データを **文字列** としてやり取りします。オブジェクトや配列をそのまま保存することはできません。

そこで使うのが **JSON**（JavaScript Object Notation）です。JavaScript のオブジェクトによく似た書き方の **文字列** で、多くのプログラミング言語やサービスで使われています。

## JSON.stringify：データ → 文字列

`JSON.stringify(値)` で、オブジェクトや配列を JSON の文字列に変換できます。

```js
const user = { name: "さくら", age: 20, tags: ["js"] };
const text = JSON.stringify(user);
console.log(text);        // {"name":"さくら","age":20,"tags":["js"]}
console.log(typeof text); // string
```

JSON では、キーも文字列も必ず **ダブルクォート `"`** で囲みます。関数や `undefined` は JSON で表せないので、取り除かれます。

```js
console.log(JSON.stringify({ a: 1, f: () => 1, u: undefined })); // {"a":1}
```

## JSON.parse：文字列 → データ

`JSON.parse(文字列)` で、JSON の文字列を元のオブジェクトや配列に戻せます。戻したものは **新しいオブジェクト** です。

```js
const back = JSON.parse(text);
console.log(back.name);     // さくら
console.log(back === user); // false（中身は同じでも別のオブジェクト）
console.log(JSON.parse("[1, 2, 3]").length); // 3
```

## 正しくない JSON は SyntaxError

JSON の書き方は JavaScript より厳しく、キーの `"` を忘れたり、最後に余分な `,` があったりすると、`JSON.parse` は **SyntaxError** を投げます。保存したデータが壊れていたり、利用者が入力したりした文字列を読むときは、`try...catch`（JavaScript 入門 12）で受け止めましょう。

```js
try {
  JSON.parse("{name: 1}");
} catch (e) {
  console.log(e.name); // SyntaxError
}
```

> 読み込みに失敗したときに「何も保存されていない」ときと同じ初期値を使うようにしておくと、データが壊れていてもアプリが動き続けます。
