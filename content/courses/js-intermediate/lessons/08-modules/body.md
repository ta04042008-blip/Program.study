## なぜファイルを分けるのか

プログラムが大きくなると、1 つのファイルにすべてを書くのは大変です。

- どこに何があるのか探しにくい
- 同じ名前の変数や関数がぶつかりやすい
- 便利な関数を、別のプログラムで使い回しにくい

そこで、役割ごとにファイルを分けます。分けた 1 つ 1 つのファイルを **モジュール** といいます。

## export：外に出す

モジュールの中で作った関数や変数は、そのままでは **ほかのファイルから見えません**。外から使ってほしいものにだけ `export` を付けます。

```js
// math.js
export function add(a, b) {
  return a + b;
}

export const TAX_RATE = 0.1;

function secret() {
  return "これは math.js の中だけで使う関数";
}
```

`secret` には `export` がないので、ほかのファイルからは使えません。中だけで使う部品を隠しておけるのも、モジュールの良いところです。

## import：読み込んで使う

別のファイルで `export` されたものは、`import { 名前 } from "./ファイル名.js"` で読み込んで使います。

```js
// main.js
import { add, TAX_RATE } from "./math.js";

console.log(add(100, 200)); // 300
console.log(TAX_RATE); // 0.1
```

- `{ }` の中には、使いたい名前だけを書きます。
- `"./math.js"` の `./` は「同じ場所にある」という意味です。
- `import { add as plus } from "./math.js";` のように `as` で別の名前を付けることもできます。

## export default：いちばんの主役を 1 つだけ

ファイルの「主役」が 1 つだけのときは、`export default` を使います。読み込む側は `{ }` なしで、好きな名前を付けて受け取ります。

```js
// greet.js
export default function greet(name) {
  return "こんにちは、" + name + "さん";
}
```

```js
// main.js
import greet from "./greet.js";
console.log(greet("たろう")); // こんにちは、たろうさん
```

`export default` は 1 つのファイルに 1 つだけです。名前付きの `export` と一緒に使うこともできます。

## この演習での書き方

演習では、エディタの上のタブでファイルを切り替えます。いちばん右のファイル（`main.js`）から実行が始まり、`import` したファイルが先に読み込まれます。「読み取り専用」と書かれたファイルは、使うだけで書き換えません。

> このサイトの演習では、`"./ファイル名.js"` の形で、同じ演習のファイルだけを読み込めます。
