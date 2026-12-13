## while 文

`for` 文は「何回繰り返すか」が決まっているときに便利でした。**回数が前もってわからない** ときは `while` 文を使います。`while ( 条件 )` の条件が true の間、中身を繰り返します。

```js
let money = 1000;
let days = 0;
while (money > 0) {
  money -= 300; // 毎日 300 円使う
  days++;
}
console.log(days); // 4（4日目にお金がなくなる）
```

> 条件が最初から false のときは、中身は1回も実行されません。また、中で条件に関わる値を変えないと **無限ループ** になるので注意しましょう。

## break：繰り返しを途中でやめる

探しものが見つかったら、それ以上調べる必要はありません。`break` を使うと、その場で繰り返しを終了できます。

```js
const names = ["たろう", "さくら", "はなこ"];
let position = -1;
for (let i = 0; i < names.length; i++) {
  if (names[i] === "さくら") {
    position = i;
    break; // 見つかったので終了
  }
}
console.log(position); // 1
```

## continue：今回だけ飛ばす

`continue` は、今回の残りの処理を飛ばして **次の回** に進みます。

```js
for (let i = 1; i <= 5; i++) {
  if (i === 3) {
    continue; // 3 だけ飛ばす
  }
  console.log(i); // 1, 2, 4, 5
}
```

## for と while の使い分け

- 回数が決まっている、配列の要素を順に調べる → `for`
- 「〜になるまで」繰り返す、回数がわからない → `while`
