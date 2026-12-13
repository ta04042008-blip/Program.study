## 条件で値を選ぶ：条件演算子

「条件によって 2 つの値のどちらかを使う」だけなら、if 文の代わりに **条件演算子**（三項演算子）で短く書けます。

```text
条件 ? 条件が true のときの値 : 条件が false のときの値
```

```js
const score = 72;
const result = score >= 60 ? "合格" : "不合格";
console.log(result); // 合格

const count = 1;
console.log(count + (count === 1 ? " item" : " items")); // 1 item
```

if 文は「処理」を分けるのに対して、条件演算子は「値」を選びます。そのため、変数への代入や `return`、テンプレートリテラルの中などで便利です。

> 条件演算子を何重にも入れ子にすると読みにくくなります。条件が 3 つ以上に分かれるときは、if 文で書いたほうがわかりやすいことが多いです。

## 値がないときの代わり：??

`a ?? b` は、`a` が `null` か `undefined` のときだけ `b` を使います（**null 合体演算子**）。

```js
const input = undefined;
console.log(input ?? "名無し"); // 名無し

const volume = 0;
console.log(volume ?? 50); // 0
console.log(volume || 50); // 50（0 は「false 扱い」なので置き換わってしまう）
```

`||` は `0` や空文字 `""` も置き換えてしまいますが、`??` は「値がない」ときだけ置き換えます。0 や空文字に意味がある値の初期値には `??` を使いましょう。

## 途中で止まる：?.

`user.address.city` のようにプロパティをたどるとき、途中の `address` が `undefined` だとエラーになります。`?.`（**オプショナルチェーン**）を使うと、途中が `null` や `undefined` なら、エラーにせず `undefined` を返して止まります。

```js
const user = { name: "Aki" };
// console.log(user.address.city); // TypeError になる
console.log(user.address?.city); // undefined

const city = user.address?.city ?? "未登録";
console.log(city); // 未登録
```

`?.` と `??` を組み合わせると、「たどれたらその値、たどれなければ初期値」を 1 行で書けます。
