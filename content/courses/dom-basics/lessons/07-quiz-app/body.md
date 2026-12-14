## 総合演習：クイズアプリ

これまでに学んだ DOM 操作をまとめて、3 問のクイズアプリを作ります。

- データ（問題・選択肢・正解）は **配列とオブジェクト** で持つ
- 画面は **データから作る**（`createElement` / `appendChild`）
- ボタンを押したら **状態を変えて**（`let` の変数）、**表示を更新する**（`textContent` / `hidden`）

## データと画面を分ける

問題をオブジェクトの配列にしておくと、問題を増やしても画面を作る処理は変わりません。

```js
const quiz = [
  { question: "1 + 2 * 3 は？", choices: ["9", "7", "5"], answer: 1 },
  { question: "配列の最後に要素を足すメソッドは？", choices: ["push", "pop", "shift"], answer: 0 }
];
let current = 0; // 今何問目か（0 から数える）
let score = 0; // 正解した数
```

`answer` は、正解の選択肢が `choices` の何番目か（0 から数える）を表します。

## 表示を作り直す関数

「今の問題を表示する」処理を関数にまとめておくと、次の問題へ進むたびに呼び出すだけで済みます。前の問題のボタンは、`textContent = ""` で中身を空にしてから作り直します。

```js
const choices = document.querySelector("#choices");
choices.textContent = ""; // 中の要素をすべて消す
```

## ボタンを押せなくする：disabled

答えたあとに別の選択肢を押せないよう、ボタンの `disabled` を `true` にします。押せなくなり、見た目も薄くなります。

```js
const button = document.querySelector("#next");
button.disabled = true; // 押せない
button.disabled = false; // また押せる
```

## 何番目のボタンが押されたか

ボタンを `for (let i = 0; ...)` で作るとき、`let` で作った `i` は 1 回ごとに別の変数になります。そのため、クリックの関数の中で `i` を使うと、そのボタンの番号がちゃんと分かります。

```js
const labels = ["A", "B", "C"];
for (let i = 0; i < labels.length; i++) {
  const button = document.createElement("button");
  button.textContent = labels[i];
  button.addEventListener("click", () => {
    console.log(i + " 番目が押されました");
  });
  document.querySelector("#choices").appendChild(button);
}
```
