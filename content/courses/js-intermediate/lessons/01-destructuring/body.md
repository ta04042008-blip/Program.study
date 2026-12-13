## まとめて取り出す書き方

オブジェクトや配列から値を取り出して変数に入れるとき、これまでは 1 つずつ書いていました。

```js
const user = { name: "Aki", age: 20 };
const name = user.name;
const age = user.age;
console.log(name, age); // Aki 20
```

**分割代入**（ぶんかつだいにゅう）を使うと、これを 1 行で書けます。

## オブジェクトの分割代入

`{ }` の中にプロパティ名を書くと、同じ名前の変数に値が入ります。

```js
const user = { name: "Aki", age: 20 };
const { name, age } = user;
console.log(name); // Aki
console.log(age); // 20
```

- 変数名を変えたいときは `{ name: userName }` のように書きます。
- プロパティがないときの値（初期値）は `{ role = "guest" }` のように `=` で決められます。

```js
const member = { name: "Ken" };
const { name: memberName, role = "guest" } = member;
console.log(memberName); // Ken
console.log(role); // guest
```

## 配列の分割代入

`[ ]` を使うと、配列の **先頭から順番に** 変数へ入ります。

```js
const scores = [90, 75, 60];
const [first, second] = scores;
console.log(first); // 90
console.log(second); // 75
```

## 関数の引数で使う

引数にオブジェクトを受け取る関数では、引数の位置で分割代入すると、必要なプロパティだけをすぐに使えます。

```js
function greet({ name, age }) {
  return name + "さん（" + age + "歳）";
}
console.log(greet({ name: "Mio", age: 18 })); // Mioさん（18歳）
```

## 変数名と同じプロパティ名は省略できる

逆に、変数からオブジェクトを作るとき、プロパティ名と変数名が同じなら `{ name: name }` を `{ name }` と短く書けます（省略記法）。

```js
const title = "入門";
const pages = 120;
const book = { title, pages };
console.log(book); // { title: "入門", pages: 120 }
```
