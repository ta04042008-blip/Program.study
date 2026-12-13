配列 `items` と、条件を判定する関数 `test` を受け取り、`test(要素)` が `true` を返した要素だけを集めた **新しい配列** を返す関数 `myFilter(items, test)` を作りましょう。

配列の `filter` メソッドと同じ働きですが、**`filter` は使わずに**、`for...of` と `push` で書きます。

```js
myFilter([1, 2, 3, 4], (n) => n % 2 === 0); // [2, 4]
```
