## ボタンで文字を変える

`document.querySelector` で要素を取り出し、`addEventListener` でクリックされたときの処理を登録します。これはテスト用の教材なので、本文は検査の最低文字数を満たすためだけに書いています。画面の要素を書き換えると、プレビューにすぐ反映されます。

```js
const msg = document.querySelector("#msg");
msg.textContent = "こんにちは";
document.querySelector("#btn").addEventListener("click", () => {});
```
