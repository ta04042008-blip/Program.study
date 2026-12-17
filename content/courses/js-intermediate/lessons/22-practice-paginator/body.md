## ページ送りできる一覧を作る

商品やお知らせがたくさんあるとき、一度に全部は表示せず、「1 ページ 10 件ずつ」に分けて表示することがよくあります。この総合演習では、そのための部品 **Paginator（ページ分け）** を作ります。

| 使うもの | どこで習ったか |
| --- | --- |
| クラス・ゲッター（`get`） | JavaScript 中級 03・19 |
| ジェネレータ・`[Symbol.iterator]` | JavaScript 中級 20・21 |
| クロージャ | JavaScript 中級 18 |

## 全体の設計

- `Paginator` クラス：配列 `items` を `pageSize` 件ずつのページに分ける
  - ゲッター `pageCount`：ページの数
  - `page(n)`：n ページ目（1 から数える）の配列
  - `*[Symbol.iterator]()`：ページを順に取り出せる
  - `pageOf(item)`：その項目が何ページ目にあるか
- `createPager(paginator)`：「今のページ」を覚えて、前へ・次へ進める操作をまとめたオブジェクトを返す（クロージャ）

## ページの数と、n ページ目の範囲

23 件を 10 件ずつに分けると、10 件・10 件・3 件の 3 ページです。ページの数は「件数 ÷ 1 ページの件数」の **切り上げ** なので、`Math.ceil` を使います。

```js
console.log(Math.ceil(23 / 10)); // 3
console.log(Math.ceil(20 / 10)); // 2
```

n ページ目（1 から数える）は、配列の `(n - 1) × pageSize` 番目から始まります。`slice(開始, 終わり)` は終わりの手前までを新しい配列で返し、終わりが配列の長さを超えても、あるところまでを返してくれます。

```js
const items = ["a", "b", "c", "d", "e"];
const size = 2;
const n = 3;
console.log(items.slice((n - 1) * size, n * size)); // ["e"]
```

## はみ出さないようにする

「次へ」を押し続けても、最後のページより先には進まないようにします。範囲の外に出そうになったら、端で止める（**範囲に収める**）処理は、画面を作るときによく使います。

```js
function clamp(value, min, max) {
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}
console.log(clamp(5, 1, 3)); // 3
console.log(clamp(0, 1, 3)); // 1
```
