## 届く注文を集計する

カフェのレジから、注文が 1 件ずつ届くとします。この総合演習では、届いた注文を集計して、商品ごとの売り上げと、売れている順のランキングを作ります。

| 使うもの | どこで習ったか |
| --- | --- |
| クラス・Map | JavaScript 中級 03・10 |
| エラー処理（throw / try...catch） | JavaScript 入門 12・JavaScript 中級 09 |
| for await...of・非同期ジェネレータ | JavaScript 中級 27 |
| sort（2 段階の順番）・slice | JavaScript 中級 05・25 |

## 全体の設計

- `OrderStats` クラス：商品ごとの売り上げ `amounts`（Map）と、集計した注文の数 `count` を持つ
  - `add(order)`：注文 `{ item, qty, price }` を 1 件足す。数量がおかしければエラー
  - `amountOf(item)`：商品の売り上げ
  - `top(n)`：売り上げの多い順に `n` 件
- `collectOrders(source)`：届く注文を `for await...of` で受け取り、集計する。おかしな注文は飛ばして数えておく

## おかしなデータは飛ばして続ける

少しずつ届くデータには、ときどきおかしなもの（数量が 0 など）がまじります。1 件おかしいからといって、集計全体を止めたくはありません。

`add` ではおかしな注文に `throw` し、受け取る側で `try...catch` して、**飛ばした件数を数えながら続け** ます。チェックはクラスの中に 1 か所にまとめ、呼ぶ側はエラーの扱いだけを決める、という分け方です。

```js
let skipped = 0;
for (const qty of [2, 0, 1]) {
  try {
    if (qty < 1) {
      throw new Error("数量は 1 以上の整数にしてください");
    }
  } catch (e) {
    skipped++;
  }
}
console.log(skipped); // 1
```

## Map を配列にして並べる

Map は `for...of` で `[キー, 値]` の組を順に取り出せます。分割代入で受け取って、並べ替えやすい配列にします。

```js
const amounts = new Map([["tea", 900], ["coffee", 700]]);
const list = [];
for (const [item, amount] of amounts) {
  list.push({ item, amount });
}
console.log(list.length); // 2
```
