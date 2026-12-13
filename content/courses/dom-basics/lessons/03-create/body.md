## 要素を新しく作る：createElement

`document.createElement("タグ名")` で、新しい要素を作れます。作っただけではまだ画面に出ません。

```js
const li = document.createElement("li");
li.textContent = "牛乳を買う";
```

## ページに追加する：appendChild

`親の要素.appendChild(子の要素)` で、作った要素を親の **最後の子** として追加します。追加した時点で画面に表示されます。

```js
const list = document.querySelector("#list");
const li = document.createElement("li");
li.textContent = "牛乳を買う";
list.appendChild(li);
```

## 配列から一覧を作る

配列の中身を `for...of` で 1 つずつ取り出し、そのたびに要素を作って追加すると、データから一覧を作れます。

```js
const fruits = ["りんご", "みかん"];
const list = document.querySelector("#list");
for (const fruit of fruits) {
  const li = document.createElement("li");
  li.textContent = fruit;
  list.appendChild(li);
}
```

作った要素にも、`classList.add` で class を付けられます。

## イベントと組み合わせる

ボタンが押されたときに要素を作れば、「入力したものを一覧に追加する」画面になります。

```js
const input = document.querySelector("#todo");
const button = document.querySelector("#add");
button.addEventListener("click", () => {
  const li = document.createElement("li");
  li.textContent = input.value;
  document.querySelector("#list").appendChild(li);
});
```

> 入力された文字は `textContent` で入れましょう。`<b>` のような文字が入力されても、タグとしてではなく文字のまま表示されます。
