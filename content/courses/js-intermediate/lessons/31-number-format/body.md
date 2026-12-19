## 大きな数は読みにくい

`1234567` と `1,234,567` では、後ろの方がずっと読みやすいですね。値段や人数などを画面に出すときは、3 けたごとに区切ったり、小数のけたをそろえたりします。

小数のけたをそろえる `toFixed` は JavaScript 入門 14 で学びました。このレッスンでは、カンマ区切りや割合の表示を、自分で文字列を組み立てずに作る方法を学びます。

## toLocaleString：地域に合わせた表示

数の `toLocaleString` は、指定した地域の書き方で数を文字列にします。`"ja-JP"` は日本語・日本の書き方です。

```js
console.log((1234567).toLocaleString("ja-JP")); // 1,234,567
console.log((-5000).toLocaleString("ja-JP")); // -5,000
console.log((1234.5).toLocaleString("ja-JP")); // 1,234.5
```

数を直接書くときは、`1234567.toLocaleString` だと小数点と区別できないので、かっこで囲みます。変数なら `n.toLocaleString("ja-JP")` と書けます。

## Intl.NumberFormat：表示のしかたを細かく決める

**`Intl.NumberFormat`** は、表示のしかたをオプションで決めた「整形の道具」を作ります。作った道具の `format(数)` で文字列にします。

```js
const twoDecimals = new Intl.NumberFormat("ja-JP", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
console.log(twoDecimals.format(1234.5)); // 1,234.50
console.log(twoDecimals.format(3)); // 3.00
```

- `minimumFractionDigits`：小数を少なくとも何けた表示するか（足りなければ 0 を補う）
- `maximumFractionDigits`：小数を最大何けたまで表示するか（それより下は四捨五入）

同じ形で何度も表示するときは、道具を 1 回だけ作って使い回すと速くなります。

## パーセントと通貨

`style` オプションで、パーセントや通貨の形にできます。パーセントでは、`0.125` のような割合を渡すと 100 倍して `%` を付けてくれます。

```js
const pct = new Intl.NumberFormat("ja-JP", { style: "percent", maximumFractionDigits: 1 });
console.log(pct.format(0.125)); // 12.5%
console.log(pct.format(1)); // 100%
const yen = new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" });
console.log(yen.format(1234.5)); // ￥1,235
```

円には小数がないので、通貨の形では 1 円未満が四捨五入されます。

## まとめ

- `toLocaleString("ja-JP")` で、3 けたごとにカンマを入れた表示になる
- `new Intl.NumberFormat(地域, オプション)` で整形の道具を作り、`format` で文字列にする
- 小数のけたは `minimumFractionDigits` / `maximumFractionDigits`、パーセントや通貨は `style` で決める
