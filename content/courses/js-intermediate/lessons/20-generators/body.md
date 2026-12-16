## 値を 1 つずつ作る関数

ふつうの関数は、`return` で値を 1 つ返したら終わりです。たくさんの値を返したいときは、配列にまとめて返します。

**ジェネレータ** は、値を **1 つずつ、求められたときに** 作って渡せる特別な関数です。`function*`（`*` 付き）で作り、`yield` で値を 1 つ渡します。

```js
function* threeSteps() {
  yield "ホップ";
  yield "ステップ";
  yield "ジャンプ";
}

for (const word of threeSteps()) {
  console.log(word);
}
// ホップ → ステップ → ジャンプ の順に表示される
```

ジェネレータを呼ぶと、すぐには中身が動きません。`for...of` が次の値を求めるたびに、次の `yield` まで進んで止まり、その値を渡します。

## next() で 1 つずつ取り出す

ジェネレータを呼んで返ってくるもの（**イテレータ**）の `next()` を呼ぶと、次の値を 1 つ取り出せます。

```js
const it = threeSteps();
console.log(it.next().value); // ホップ
console.log(it.next().value); // ステップ
console.log(it.next().value); // ジャンプ
console.log(it.next().done);  // true（もう値がない）
```

`next()` は `{ value: 値, done: 終わったかどうか }` を返します。`for...of` は、この `next()` を `done` が `true` になるまで呼んでくれます。

## 配列にする

スプレッド構文 `[...]` を使うと、ジェネレータが作る値をすべて配列にできます。

```js
function* countDown(n) {
  for (let i = n; i >= 1; i--) {
    yield i;
  }
}

console.log([...countDown(5)]); // [5, 4, 3, 2, 1]
```

## 終わりのないジェネレータ

ジェネレータは求められた分しか値を作らないので、**終わりのない** 並びも表せます。

```js
function* evens() {
  let n = 0;
  while (true) {
    yield n;
    n += 2;
  }
}

const result = [];
for (const n of evens()) {
  if (result.length === 4) {
    break;
  }
  result.push(n);
}
console.log(result); // [0, 2, 4, 6]
```

`while (true)` でも、`yield` のところで止まって次を待つので、無限ループにはなりません。ただし、`[...evens()]` のように **すべて** を求めると終わらなくなるので、`break` などで必要な分だけ取り出します。
