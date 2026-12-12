## 配列メソッドとは

配列には、繰り返し処理を短く書ける便利なメソッドがあります。どれも **元の配列は変更せず**、結果を新しく返します。

## アロー関数

配列メソッドには「関数」を渡します。そのとき、短く書ける **アロー関数** がよく使われます。

```js
// ふつうの関数
function double(n) {
  return n * 2;
}

// アロー関数（同じ意味）
const double2 = (n) => n * 2;

console.log(double2(5)); // 10
```

`(引数) => 式` と書くと、その式の結果が自動的に返されます（`return` は不要）。

## map：各要素を変換する

```js
const prices = [100, 200, 300];
const withTax = prices.map((p) => p * 1.1);
console.log(withTax); // [110.00000000000001, 220.00000000000003, 330]
```

> 小数の計算では、ごくわずかな誤差が出ることがあります。表示するときは `Math.round()` で整数に丸めるなどの工夫をします。

```js
const names = [{ name: "さくら" }, { name: "たろう" }].map((m) => m.name);
console.log(names); // ["さくら", "たろう"]
```

## filter：条件に合う要素だけ残す

渡した関数が `true` を返した要素だけが残ります。

```js
const nums = [5, 12, 8, 21];
const big = nums.filter((n) => n >= 10);
console.log(big); // [12, 21]
```

## reduce：1つの値にまとめる

`reduce((合計, 要素) => 次の合計, 初期値)` の形で、要素を順番に合計などにまとめます。

```js
const total = [1, 2, 3, 4].reduce((sum, n) => sum + n, 0);
console.log(total); // 10
```

## 組み合わせる

メソッドは続けて書けます（**メソッドチェーン**）。

```js
const scores = [40, 75, 90, 55];
const passedCount = scores.filter((s) => s >= 60).length;
console.log(passedCount); // 2
```
