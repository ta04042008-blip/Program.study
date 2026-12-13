## フォームと submit イベント

入力欄と送信ボタンを `<form>` で囲むと、ボタンを押したとき（入力欄で Enter キーを押したときも）に **submit イベント** が起きます。入力をまとめて受け取るときは、ボタンの click ではなく、フォームの submit を使うのが基本です。

```js
const form = document.querySelector("#signup");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("送信されました");
});
```

## preventDefault で「ページの移動」を止める

フォームは本来、送信するとデータをサーバーへ送り、**ページを読み込み直します**。JavaScript で入力を処理するときは、これを止める必要があります。

イベントの関数は、引数で **イベントの情報**（`event`）を受け取れます。`event.preventDefault()` を呼ぶと、ブラウザの既定の動作（ここではフォームの送信とページの移動）が止まります。

> 演習のプレビューでは、安全のためフォームは実際には送信されません。それでも、本物のページでは `preventDefault()` を忘れるとページが読み込み直され、表示した結果が消えてしまいます。採点では、呼んでいるかどうかも確かめます。

## 入力をチェックする

送信された値が正しいかを確かめ、だめなときは理由を表示します。これを **入力チェック**（バリデーション）といいます。

```js
const form = document.querySelector("#signup");
const nickname = document.querySelector("#nickname");
const error = document.querySelector("#error");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nickname.value.trim();
  if (name === "") {
    error.textContent = "ニックネームを入力してください";
    return;
  }
  error.textContent = "";
  console.log(name + " さんを登録します");
});
```

- `trim()` で前後の空白を取り除いてから調べると、空白だけの入力も「空」として扱えます。
- だめなときは `return` で処理を終えます。正しいときは、前に出したエラーを消すのを忘れずに。

## 数を入力してもらうとき

入力欄の `value` はいつも **文字列** です。数として比べるときは `Number()` で変換します。数にできない文字は `NaN` になり、`NaN` はどんな数と比べても `false` になります。

```js
console.log(Number("20")); // 20
console.log(Number("abc")); // NaN
console.log(Number("abc") < 0); // false
console.log(Math.floor(2.5) === 2.5); // false（整数ではない）
```

入力チェックでは「正しくない場合」を 1 つずつ `||` でつないで調べると、もれなく書けます。
