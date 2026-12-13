## 時間のかかる処理を待つ

インターネットからデータを読み込むときのように、**結果が出るまで時間のかかる処理** があります。JavaScript は、その間プログラム全体を止めずに、先に次の行へ進みます。このような処理を **非同期処理**（ひどうきしょり）といいます。

いちばん簡単な例が `setTimeout` です。指定したミリ秒（1000 ミリ秒 = 1 秒）が経ってから、渡した関数を実行します。

```js
console.log("1: はじめ");
setTimeout(() => {
  console.log("3: 0.5 秒後");
}, 500);
console.log("2: 先に進む");
```

表示の順番は `1 → 2 → 3` です。`setTimeout` は「あとで実行する予約」をするだけで、待たずに次の行へ進むからです。

## Promise：あとで結果を返す「約束」

**Promise**（プロミス）は、「処理が終わったら結果を渡す」という約束を表すオブジェクトです。`new Promise` に渡す関数の中で、終わったときに `resolve(結果)` を呼びます。

```js
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve("待ちました"), ms);
  });
}

wait(300).then((message) => {
  console.log(message); // 待ちました
});
```

`.then(関数)` で、約束が果たされた（**解決**した）ときに実行する処理を登録できます。

## async / await：待つ処理を順番に書く

関数の前に `async` を付けると、その中で `await` が使えます。`await Promise` と書くと、Promise が解決するまで **その関数の中だけ** 待ってから、結果を受け取ります。

```js
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function cook() {
  console.log("お湯をわかす");
  await wait(300);
  console.log("めんをゆでる");
  await wait(300);
  return "できあがり";
}

cook().then((result) => console.log(result));
```

- `async` を付けた関数は、必ず Promise を返します（`return` した値は、その Promise の結果になります）。
- だから `async` 関数の結果を使うときも、`await` か `.then` で待つ必要があります。

## 失敗したとき：reject と try...catch

処理が失敗したときは、`resolve` の代わりに `reject(エラー)` を呼びます。`await` している側では、いつもの `try...catch` でエラーを受け取れます。

```js
function findUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id === 1) {
        resolve({ id: 1, name: "Aki" });
      } else {
        reject(new Error("ユーザーが見つかりません"));
      }
    }, 100);
  });
}

async function show(id) {
  try {
    const user = await findUser(id);
    console.log(user.name);
  } catch (e) {
    console.log("エラー: " + e.message);
  }
}

show(2); // エラー: ユーザーが見つかりません
```

> `await` を付け忘れると、結果ではなく Promise そのものを受け取ってしまいます。採点で「実際: Promise」と出たら、`await` を付け忘れていないか確認しましょう。
