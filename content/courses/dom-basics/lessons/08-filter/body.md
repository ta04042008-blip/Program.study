## 入力するたびに一覧を絞り込む

検索欄に文字を入れると、その場で一覧が絞り込まれる画面はよく見かけます。これは次の組み合わせで作れます。

1. 入力欄の **`input` イベント**（DOM 操作入門 02）で、文字が変わるたびに処理を動かす
2. 一覧の要素を 1 つずつ見て、入力した文字を **含むか**（`includes`）調べる
3. 含まなければ **`hidden`**（DOM 操作入門 06）で隠し、含めば表示する

```js
const search = document.querySelector("#search");
const items = document.querySelectorAll("#items li");

search.addEventListener("input", () => {
  const word = search.value.trim();
  for (const item of items) {
    item.hidden = !item.textContent.includes(word);
  }
});
```

- `search.value` は、入力欄に今入っている文字列です。
- `trim()` で前後の空白を取り除くと、うっかり入れた空白で何も見つからなくなるのを防げます。
- 空の文字列 `""` は、どんな文字列にも「含まれる」ので（`"りんご".includes("")` は `true`）、入力を消すと全部表示に戻ります。

## 大文字と小文字を同じに扱う

`"Apple".includes("apple")` は `false` です。英字を区別せずに探すには、両方を `toLowerCase()` で小文字にそろえてから比べます。

```js
const word = "APPLE";
console.log("Apple パイ".toLowerCase().includes(word.toLowerCase())); // true
```

## 何件見つかったかを伝える

絞り込んだ結果は、件数や「見つかりませんでした」の表示で伝えると親切です。隠していない要素を数えれば件数が分かります。

```js
let shown = 0;
for (const item of items) {
  if (!item.hidden) {
    shown++;
  }
}
document.querySelector("#count").textContent = shown + " 件";
```

0 件のときに何も表示されないと、利用者は「壊れているのかな？」と迷ってしまいます。結果が 0 件のときの表示も忘れずに用意しましょう。
