## if 文

`if` を使うと、条件が成り立つとき（**true** のとき）だけ処理を実行できます。

```js
const temperature = 30;

if (temperature >= 25) {
  console.log("暑いですね");
}
```

## else と else if

条件が成り立たないときの処理は `else`、さらに別の条件を調べたいときは `else if` を使います。

```js
function judge(temperature) {
  if (temperature >= 25) {
    return "暑い";
  } else if (temperature >= 15) {
    return "ちょうどいい";
  } else {
    return "寒い";
  }
}

console.log(judge(18)); // ちょうどいい
```

条件は **上から順に** 調べられ、最初に成り立ったものだけが実行されます。

## 比較演算子

- `a === b`：等しい
- `a !== b`：等しくない
- `a > b` / `a < b`：より大きい / より小さい
- `a >= b` / `a <= b`：以上 / 以下

> 等しいかどうかは `==` ではなく `===` を使いましょう。`==` は型を自動変換するため、思わぬ結果になることがあります。

## 条件を組み合わせる：論理演算子

2つ以上の条件を組み合わせたいときは **論理演算子** を使います。

- `a && b`：a と b の **両方** が true のとき true（かつ）
- `a || b`：a と b の **どちらか** が true のとき true（または）
- `!a`：a の true / false を **反対** にする（〜ではない）

```js
const age = 20;
const hasTicket = true;

if (age >= 18 && hasTicket) {
  console.log("入場できます");
}

const score = 120;
if (score < 0 || score > 100) {
  console.log("点数の範囲外です");
}

console.log(!hasTicket); // false
```
