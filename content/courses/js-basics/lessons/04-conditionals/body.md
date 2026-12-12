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
