## 代入はコピーではない

オブジェクトや配列を別の変数に代入しても、**中身は複製されません**。2 つの変数が **同じ 1 つのもの** を指すだけです。

```js
const a = { name: "Aoi", score: 80 };
const b = a;
b.score = 100;
console.log(a.score); // 100（a も変わる）
console.log(a === b); // true
```

元のデータを残したまま、変えたものを別に作りたいときは、**コピー** を作る必要があります。

## スプレッドで浅いコピー

スプレッド構文（JavaScript 中級 02）を使うと、新しいオブジェクトや配列を作れます。

```js
const c = { ...a };
c.score = 50;
console.log(a.score); // 100（a は変わらない）
console.log(a === c); // false
```

ただし、スプレッドで新しくなるのは **いちばん外側だけ** です。中にあるオブジェクトや配列は、元と同じものを指したままです。これを **浅いコピー** といいます。

```js
const post = { title: "日記", tags: ["js"] };
const copy = { ...post };
copy.tags.push("css");
console.log(post.tags); // ["js", "css"]（元の tags も変わってしまう）
console.log(post.tags === copy.tags); // true
```

中の配列も変えたいなら、その配列もスプレッドで作り直します。

```js
const copy2 = { ...post, tags: [...post.tags, "html"] };
console.log(post.tags.length); // 2
console.log(copy2.tags.length); // 3
```

## 深いコピー

中の中まで、すべてを新しく作ったコピーを **深いコピー** といいます。

- JSON（JavaScript 中級 15）を使う：`JSON.parse(JSON.stringify(値))`。手軽だが、関数・`undefined`・`Date` などはそのまま写せない
- 新しいブラウザには、深いコピーを作る `structuredClone(値)` という関数もある
- 自分で作る：配列なら要素を 1 つずつ、オブジェクトならプロパティを 1 つずつ、**同じ関数でコピー** する（再帰）

```js
const deep = JSON.parse(JSON.stringify(post));
deep.tags.push("x");
console.log(post.tags.length); // 2（元は変わらない）
```

## いつコピーが必要？

関数の引数で受け取ったオブジェクトを書きかえると、呼び出した側のデータまで変わってしまいます。「元を変えずに、新しいものを返す」関数にしておくと、思わぬところでデータが変わる不具合を防げます。
