## Web ページと DOM

ブラウザは、HTML を読み込むと、見出しや段落、ボタンなどの **要素** を、JavaScript から操作できる形に変えます。これを **DOM**（ドム：Document Object Model）といいます。JavaScript で DOM を書き換えると、画面の表示がすぐに変わります。

このコースの演習では、問題ごとに用意された小さなページ（プレビューに表示されます）を、JavaScript で操作します。

## 要素を取り出す：querySelector

`document.querySelector("セレクタ")` で、条件に合う **最初の要素** を取り出せます。セレクタは CSS と同じ書き方です。

- `"#title"`：id が title の要素
- `".price"`：class が price の要素
- `"button"`：button 要素

```js
const title = document.querySelector("#title");
console.log(title.textContent); // 見出しの文字
```

## 文字を書き換える：textContent

要素の `textContent` を読むと中の文字が、代入すると文字を書き換えられます。

```js
const title = document.querySelector("#title");
title.textContent = "ようこそ";
```

> 文字を表示するときは `textContent` を使いましょう。HTML として解釈されないので、入力された文字をそのまま安全に表示できます。

## 見た目を切り替える：classList

要素の `class` を付けたり外したりすると、CSS の見た目を切り替えられます。

```js
const status = document.querySelector("#status");
status.classList.add("done"); // class="done" を付ける
status.classList.remove("done"); // 外す
console.log(status.classList.contains("done")); // false
```

## まとめて取り出す：querySelectorAll

`document.querySelectorAll("セレクタ")` は、条件に合う **すべての要素** を返します。`for...of` で順番に処理できます。

```js
const items = document.querySelectorAll(".item");
console.log(items.length); // 要素の数
for (const item of items) {
  console.log(item.textContent);
}
```
