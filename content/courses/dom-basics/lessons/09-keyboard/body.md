## キーを押したときに反応する

キーボードのキーが押されると、そのとき入力中の要素で **`keydown` イベント** が起きます。イベントの `key` プロパティで、どのキーかが分かります。

```js
const input = document.querySelector("#tag-input");
input.addEventListener("keydown", (event) => {
  console.log(event.key);
});
```

| 押したキー | `event.key` |
| --- | --- |
| Enter | `"Enter"` |
| Esc | `"Escape"` |
| ↑ / ↓ | `"ArrowUp"` / `"ArrowDown"` |
| a | `"a"`（Shift を押しながらなら `"A"`） |

## Enter で追加、Esc で消す

`if` で `event.key` を調べれば、キーごとに処理を分けられます。フォームを使わない入力欄でも、Enter で追加できるようになります。

```js
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    console.log("追加：" + input.value);
  } else if (event.key === "Escape") {
    input.value = "";
  }
});
```

## 矢印キーで選ぶ

一覧を ↑ ↓ キーで選べるようにするには、「今どれを選んでいるか」の番号を変数に持っておき、キーが押されたら番号を変えて表示を更新します。

```js
const options = document.querySelectorAll("#menu li");
let selected = 0;

function show() {
  for (let i = 0; i < options.length; i++) {
    options[i].classList.toggle("selected", i === selected);
  }
}
```

`classList.toggle(名前, 条件)` は、条件が `true` ならクラスを付け、`false` なら外します。

矢印キーには「ページをスクロールする」という既定の動作があります。自分で処理するときは `event.preventDefault()`（DOM 操作入門 04）で止めておくと、選ぶたびに画面が動いてしまうのを防げます。

## キーボードだけでも使えるように

マウスが使えない人や、キーボードのほうが速い人もいます。

- `ul` のように本来は入力できない要素で `keydown` を受け取るには、`tabindex="0"` を付けて **Tab キーで移動できる** ようにします。
- 選んでいる項目は、色だけでなく `aria-selected="true"` でも伝えると、スクリーンリーダーの利用者にも分かります。
