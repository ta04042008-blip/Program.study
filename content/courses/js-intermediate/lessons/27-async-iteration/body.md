## 少しずつ届くデータ

チャットのメッセージ、センサーの値、何ページにも分かれた検索結果…。データが **一度に全部ではなく、時間をおいて少しずつ届く** ことがあります。

ジェネレータ（JavaScript 中級 20）は値を 1 つずつ `yield` で渡せました。そこに `async`（JavaScript 中級 04）を組み合わせると、**待ちながら 1 つずつ値を渡す** ことができます。

## 非同期ジェネレータ：async function*

`async function*` で作る関数を **非同期ジェネレータ** といいます。中で `await` で待ってから、`yield` で値を渡せます。

```js
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function* messages() {
  await wait(100);
  yield "こんにちは";
  await wait(100);
  yield "元気？";
}
```

## for await...of：届くたびに処理する

非同期ジェネレータの値は、`async` 関数の中で `for await (const 変数 of ...)` を使って取り出します。値が届くまで待ち、届いたら中の処理をする、をくり返します。

```js
async function show() {
  for await (const text of messages()) {
    console.log(text);
  }
  console.log("おわり");
}
show();
// こんにちは
// 元気？
// おわり
```

ふつうの `for...of` と同じように、`break` で途中でやめることもできます。やめると、ジェネレータもそこで止まります。

## Promise.all との違い

`Promise.all`（JavaScript 中級 14）は「全部がそろうまで待ってから、まとめて」受け取ります。`for await...of` は「1 つ届くたびに」処理します。

| | Promise.all | for await...of |
| --- | --- | --- |
| 受け取り方 | 全部そろってからまとめて | 1 つずつ届いた順に |
| 途中でやめる | できない | `break` でできる |
| 向いている場面 | 決まった数の処理を同時に待つ | いくつ届くか分からない、少しずつ届く |
