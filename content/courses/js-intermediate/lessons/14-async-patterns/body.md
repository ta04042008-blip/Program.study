## 1 つずつ待つと、時間がかかる

非同期処理（JavaScript 中級 04）で、`await` を使うと待つ処理を順番に書けました。でも、**お互いに関係のない処理** まで 1 つずつ待つと、そのぶん時間がかかります。

```js
function delay(ms, value) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(value), ms);
  });
}

async function oneByOne() {
  const a = await delay(300, "A"); // 300 ミリ秒待つ
  const b = await delay(300, "B"); // さらに 300 ミリ秒待つ
  return a + b;                     // 合計 600 ミリ秒
}
```

## Promise.all：まとめて始めて、全部を待つ

`Promise.all([...])` に Promise の配列を渡すと、**全部が終わったときに、結果を同じ順番の配列にして** 解決する Promise が返ります。処理は同時に進むので、いちばん長いものの時間だけで済みます。

```js
async function together() {
  const results = await Promise.all([delay(300, "A"), delay(100, "B")]);
  console.log(results); // ["A", "B"]（終わった順ではなく、渡した順）
}
together();
```

配列の `map` と組み合わせると、たくさんの処理をまとめて始められます。

```js
async function doubleAll() {
  const results = await Promise.all([1, 2, 3].map((n) => delay(100, n * 2)));
  console.log(results); // [2, 4, 6]
}
doubleAll();
```

1 つでも失敗（reject）すると、`Promise.all` 全体がそのエラーで失敗します。`try...catch` で受け止めましょう。

```js
function fail(ms) {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject(new Error("読み込みに失敗しました")), ms);
  });
}

async function tryAll() {
  try {
    await Promise.all([delay(100, "A"), fail(50)]);
  } catch (e) {
    console.log(e.message); // 読み込みに失敗しました
  }
}
tryAll();
```

## Promise.race：いちばん早く終わったものを使う

`Promise.race([...])` は、**いちばん早く終わった（解決または失敗した）もの** の結果になります。「一定時間を過ぎたらあきらめる」という **時間切れ** の仕組みによく使われます。

```js
async function quickOne() {
  const winner = await Promise.race([delay(300, "遅い"), delay(100, "速い")]);
  console.log(winner); // 速い
}
quickOne();
```

> 順番に意味がある処理（前の結果を次に使うなど）は `await` で 1 つずつ、関係のない処理は `Promise.all` でまとめて、と使い分けましょう。
