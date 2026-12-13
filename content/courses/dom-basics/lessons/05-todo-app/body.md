## 要素を消す：remove

`要素.remove()` で、その要素をページから取り除けます。

```js
const notice = document.querySelector("#notice");
notice.remove(); // #notice が画面から消える
```

## 作った要素ごとにイベントを登録する

`createElement` で作った要素にも、`addEventListener` でイベントを登録できます。たとえば「1 行ごとに削除ボタンがある一覧」は、行を作るたびにボタンも作り、そのボタンに「自分の行を消す」関数を登録します。

```js
const li = document.createElement("li");
const del = document.createElement("button");
del.textContent = "削除";
del.addEventListener("click", () => {
  li.remove(); // この関数は、作ったときの li を覚えている
});
li.appendChild(del);
```

関数は、作られたときに見えていた変数（ここでは `li`）を覚えています（スコープのレッスンを思い出しましょう）。そのため、どのボタンを押しても、正しく「自分の行」だけが消えます。

## class を切り替える：classList.toggle

`classList.toggle("done")` は、class が付いていなければ付け、付いていれば外します。「押すたびに完了／未完了を切り替える」ときに便利です。

```js
const item = document.querySelector("#item");
item.classList.toggle("done");
console.log(item.classList.contains("done")); // true
item.classList.toggle("done");
console.log(item.classList.contains("done")); // false
```

## 表示をまとめて更新する関数

件数の表示のように、追加・削除・切り替えの **どの操作のあとにも** 更新が必要なものは、関数にまとめておき、操作のたびに呼び出します。こうすると、更新し忘れや、操作ごとに計算がずれるのを防げます。

```js
function updateRemaining() {
  const items = document.querySelectorAll("#todo-list li");
  document.querySelector("#remaining").textContent = "残り " + items.length + " 件";
}
```

このレッスンでは、これまでの内容をまとめて「やることリスト」を完成させます。
