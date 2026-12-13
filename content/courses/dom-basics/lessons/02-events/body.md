## イベントとは

ボタンを押す、文字を入力する、といった **ユーザーの操作** をきっかけに処理を動かすと、ページを「操作できる」ものにできます。この操作のことを **イベント** といいます。

## addEventListener

`要素.addEventListener("イベント名", 関数)` と書くと、そのイベントが起きるたびに関数が呼び出されます。

```js
const button = document.querySelector("#hello");
button.addEventListener("click", () => {
  console.log("押されました");
});
```

ポイントは、**関数はその場では実行されない** ことです。登録しておいた関数が、ボタンが押されたときに（何度でも）実行されます。

よく使うイベント：

| イベント名 | 起きるとき |
| --- | --- |
| `click` | 要素がクリック（タップ）されたとき |
| `input` | 入力欄の中身が変わったとき |

## 状態を変数に持つ

クリックの回数のように、操作のたびに変わる値は、関数の **外** で `let` を使って用意します。関数の中で用意すると、呼び出されるたびに最初の値に戻ってしまいます。

```js
let count = 0;
const button = document.querySelector("#hello");
button.addEventListener("click", () => {
  count++;
  button.textContent = count + " 回押されました";
});
```

## 入力欄の値：value

`input` 要素に入力された文字は `value` で読み取れます。

```js
const input = document.querySelector("#name");
input.addEventListener("input", () => {
  console.log(input.value);
});
```

演習の採点では、テストのコードが `click()` などでボタンを押したことにして、画面がどう変わるかを確かめます。プレビューでは、実際にボタンを押して試せます。
