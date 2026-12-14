## エラーにも種類がある

JavaScript入門では `throw new Error("...")` でエラーを投げ、`try...catch` で受け止めました。実は JavaScript には、もともといくつかの **エラーの種類** があります。

```js
try {
  null.length;
} catch (e) {
  console.log(e.name); // TypeError
}
```

`e.name` でエラーの種類の名前が分かります。`TypeError` は「その値にはできない操作をした」ときのエラーです。

## extends：クラスを受け継ぐ

自分のプログラム用に、エラーの種類を **新しく作る** こともできます。そのために使うのが、クラスの **継承**（`extends`）です。

```js
class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}
```

- `class 新しいクラス extends 元のクラス` で、元のクラスの性質を **受け継いだ** クラスを作れます。
- `constructor` の中では、最初に `super(...)` で **元のクラスの constructor** を呼びます。`Error` の constructor にメッセージを渡すので、`e.message` が使えるようになります。
- `this.name` に自分のクラス名を入れておくと、エラーの表示が分かりやすくなります。

## instanceof：どのクラスから作られたか調べる

`値 instanceof クラス` は、その値がそのクラス（または受け継いだクラス）から作られていれば `true` になります。

```js
const e = new ValidationError("名前を入力してください");
console.log(e instanceof ValidationError); // true
console.log(e instanceof Error);           // true（Error を受け継いでいる）
console.log(e.message);                    // 名前を入力してください
```

## エラーの種類で処理を分ける

`catch` の中で `instanceof` を使うと、エラーの種類ごとに対応を変えられます。**想定していないエラーは `throw e;` で投げ直す** のが大切です。何でも受け止めてしまうと、プログラムの本当の不具合に気づけなくなります。

```js
function checkName(name) {
  if (name === "") {
    throw new ValidationError("名前を入力してください");
  }
  return name;
}

try {
  checkName("");
} catch (e) {
  if (e instanceof ValidationError) {
    console.log("入力エラー：" + e.message); // 入力エラー：名前を入力してください
  } else {
    throw e;
  }
}
```

## finally：必ず実行したい後片付け

`try...catch` のあとに `finally { }` を付けると、エラーが起きても起きなくても **必ず** 最後に実行されます。`try` の中で `return` しても実行されます。読み込み中の表示を消すなど、後片付けに使います。

```js
function load(ok) {
  console.log("読み込み開始");
  try {
    if (!ok) {
      throw new Error("失敗しました");
    }
    return "データ";
  } finally {
    console.log("読み込み終了");
  }
}

console.log(load(true));
// 読み込み開始
// 読み込み終了
// データ
```

`load(false)` のときも「読み込み終了」が表示されてから、エラーが呼び出し元に伝わります。`catch` を書かずに `try...finally` だけでも使えます。
