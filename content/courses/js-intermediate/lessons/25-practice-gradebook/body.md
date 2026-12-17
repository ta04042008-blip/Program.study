## 成績表を作る

この総合演習では、テストの点数を記録して、科目ごとの平均・合計点の順位・桁をそろえた表を作る **成績表** を作ります。

| 使うもの | どこで習ったか |
| --- | --- |
| クラス | JavaScript 中級 03 |
| filter / map / reduce・sort | JavaScript 入門 09・JavaScript 中級 05 |
| Map | JavaScript 中級 10 |
| padStart / padEnd・toFixed | JavaScript 中級 23・JavaScript 入門 14 |

## 全体の設計

- `GradeBook` クラス：点数の記録 `records`（`{ name, subject, score }` の配列）を持つ
  - `add(name, subject, score)`：記録を 1 件足す（点数を確かめる）
  - `average(subject)`：科目の平均点
  - `ranking()`：人ごとの合計点を、高い順に並べた配列
- `formatRanking(book)`：順位を、桁をそろえた文字列の配列にする

## 人ごとに合計する：Map

同じ人の記録が何件もあるので、名前をキーにした `Map` に合計を足していきます。まだ記録のない人は `get` が `undefined` を返すので、`|| 0` で 0 として扱います。

```js
const totals = new Map();
for (const r of [{ name: "Aoi", score: 80 }, { name: "Aoi", score: 70 }]) {
  totals.set(r.name, (totals.get(r.name) || 0) + r.score);
}
console.log(totals.get("Aoi")); // 150
```

## 並べる順番を 2 段階で決める

合計点が同じ人がいたら、名前の順（アルファベット順）に並べることにします。比較関数の中で、まず合計点をくらべ、同じときだけ名前をくらべます。

```js
const list = [{ name: "Ren", total: 150 }, { name: "Aoi", total: 150 }, { name: "Mio", total: 72 }];
list.sort((a, b) => {
  if (a.total !== b.total) {
    return b.total - a.total;
  }
  return a.name < b.name ? -1 : 1;
});
console.log(list[0].name); // Aoi
```

`b.total - a.total` は、合計点の **高い** 順です（`a.total - b.total` なら低い順）。
