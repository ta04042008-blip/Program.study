## Map：キーと値の組を集める

**Map** は、オブジェクトと同じように「キー → 値」の組を集めるための入れ物です。

```js
const prices = new Map();
prices.set("りんご", 120);
prices.set("みかん", 80);

console.log(prices.get("りんご")); // 120
console.log(prices.has("ぶどう")); // false
console.log(prices.get("ぶどう")); // undefined
console.log(prices.size);          // 2
console.log(prices);               // Map(2) { "りんご" => 120, "みかん" => 80 }
```

| 書き方 | 意味 |
| --- | --- |
| `new Map()` | 空の Map を作る |
| `map.set(キー, 値)` | 組を追加する（同じキーなら上書き） |
| `map.get(キー)` | 値を取り出す（ないときは `undefined`） |
| `map.has(キー)` | キーがあるか（`true` / `false`） |
| `map.delete(キー)` | 組を取り除く |
| `map.size` | 組の数 |

`for...of` で、追加した順に `[キー, 値]` の組を取り出せます。分割代入と組み合わせると読みやすくなります。

```js
for (const [name, price] of prices) {
  console.log(name + "：" + price + "円");
}
// りんご：120円
// みかん：80円
```

## オブジェクトとの違い

- Map のキーには、文字列だけでなく **数値やオブジェクトも** そのまま使えます。
- オブジェクトには、はじめから `constructor` などの名前が隠れています。利用者が入力した言葉をキーにするなら、Map のほうが安全です。

```js
const obj = {};
console.log(typeof obj["constructor"]); // function（最初から入っている）

const map = new Map();
console.log(map.get("constructor"));    // undefined
```

## 出現回数を数える

「まだなければ 0」として 1 を足す、という書き方は、`??`（JavaScript 中級 06）を使うと 1 行で書けます。

```js
const counts = new Map();
for (const fruit of ["りんご", "みかん", "りんご"]) {
  counts.set(fruit, (counts.get(fruit) ?? 0) + 1);
}
console.log(counts.get("りんご")); // 2
```

## Set：重複しない値の集まり

**Set** は、**同じ値を 1 つしか持たない** 入れ物です。

```js
const tags = new Set();
tags.add("js");
tags.add("css");
tags.add("js"); // すでにあるので増えない

console.log(tags.size);       // 2
console.log(tags.has("css")); // true
```

配列を渡して作ると重複が取り除かれます。スプレッド構文で配列に戻せます。

```js
const nums = [3, 1, 3, 2, 1];
const unique = [...new Set(nums)];
console.log(unique); // [3, 1, 2]（最初に出てきた順）
```

`has` で「含まれているか」を調べるのは、配列の要素を 1 つずつ比べるよりずっと速く、データが多いときに役立ちます。
