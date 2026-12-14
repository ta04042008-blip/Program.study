## 見せる・隠す：hidden

要素の `hidden` を `true` にすると、その要素は画面から隠れます。`false` に戻すと、また表示されます。HTML では `<p hidden>` のように書いておくと、最初から隠れた状態になります。

```js
const answer = document.querySelector("#answer");
answer.hidden = true; // 隠す
answer.hidden = false; // 表示する
answer.hidden = !answer.hidden; // 表示と非表示を入れかえる
```

`remove()` と違って要素はページに残っているので、何度でも表示し直せます。

## 属性を読み書きする：setAttribute / getAttribute

HTML のタグに書く `type="button"` のような設定を **属性** といいます。`setAttribute("属性名", "値")` で書き込み、`getAttribute("属性名")` で読み取れます。値はいつも **文字列** です。

```js
const button = document.querySelector("#more");
button.setAttribute("aria-expanded", "true");
console.log(button.getAttribute("aria-expanded")); // "true"（文字列）
```

`aria-expanded` は、「このボタンで開くものが、いま開いているか」をスクリーンリーダー（画面を読み上げるソフト）に伝える属性です。見た目だけでなく、この属性も一緒に切り替えると、目の見えない人にも状態が伝わります。

## 要素に情報を持たせる：data 属性と dataset

`data-` で始まる属性には、自分で好きな情報を書いておけます。JavaScript からは `dataset` で読み取れます（`data-target` なら `dataset.target`）。

```html
<button class="open" data-target="detail">くわしく</button>
<p id="detail" hidden>くわしい説明です。</p>
```

```js
const button = document.querySelector(".open");
const id = button.dataset.target; // "detail"
const detail = document.getElementById(id);
detail.hidden = false;
```

ボタンごとに `data-target` で「どの要素を開くか」を書いておけば、同じ処理を `for...of` でまとめて登録できます。

```js
for (const button of document.querySelectorAll(".open")) {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);
    target.hidden = !target.hidden;
  });
}
```
