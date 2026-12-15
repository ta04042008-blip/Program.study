## 同じものが 2 回出てくるか調べる

配列の中に、同じ数が 2 回以上出てくるかを調べてみましょう。すぐに思いつくのは、**すべての 2 つの組み合わせをくらべる** 方法です。

```js
function hasDuplicateSlow(nums) {
  let checks = 0;
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      checks++;
      if (nums[i] === nums[j]) {
        console.log("くらべた回数：" + checks);
        return true;
      }
    }
  }
  console.log("くらべた回数：" + checks);
  return false;
}

console.log(hasDuplicateSlow([3, 8, 1, 5, 2])); // false
```

5 個なら 10 回くらべます。1000 個なら 499500 回です。数が 10 倍になると、くらべる回数はおよそ 100 倍になってしまいます（選択ソート（アルゴリズム入門 08）と同じ増え方です）。

## 見たものをオブジェクトに覚えておく

もっと速い方法があります。配列を前から 1 回だけ見ていき、**見た数をオブジェクトに覚えておく** のです。

```js
function hasDuplicate(nums) {
  const seen = {};
  for (const n of nums) {
    if (seen[n] === true) {
      return true;
    }
    seen[n] = true;
  }
  return false;
}

console.log(hasDuplicate([3, 8, 1, 5, 2])); // false
console.log(hasDuplicate([3, 8, 1, 8, 2])); // true
```

`seen[n]` のように、`[]` の中に変数を書くと、その値をキー（名前）にしてプロパティを読み書きできます。オブジェクトは、キーから値を **すぐに** 取り出せるように作られているので、何個覚えていても 1 回で調べられます。

1000 個なら、見る回数は多くても 1000 回です。二重ループの 499500 回とくらべると、ずっと少なくなります。このように、キーで値をすぐに取り出せる入れ物を **ハッシュ表** と呼びます。

## 数を数える

覚えておくのは `true` だけではありません。キーごとに **出てきた回数** を覚えておくこともできます。

```js
const fruits = ["りんご", "みかん", "りんご", "ぶどう", "りんご"];
const counts = {};
for (const f of fruits) {
  if (counts[f] === undefined) {
    counts[f] = 0;
  }
  counts[f]++;
}
console.log(counts["りんご"]); // 3
console.log(counts["ぶどう"]); // 1
console.log(counts["メロン"]); // undefined（一度も出てこなかった）
```

まだ覚えていないキーを読むと `undefined` になります。最初の 1 回は 0 を入れてから 1 を足します。

## 気をつけること：キーは文字列になる

オブジェクトのキーは、数を入れても **文字列** として扱われます。そのため `seen[1]` と `seen["1"]` は同じ場所です。

```js
const seen = {};
seen[1] = true;
console.log(seen["1"]); // true
```

数だけ、または文字列だけを覚えるときは問題ありません。数と文字列が混ざるときは、JavaScript 中級で学ぶ Map を使うと区別できます。

## 手間とメモリの交換

オブジェクトに覚える方法は速い代わりに、覚えておくための **メモリ** を使います。動的計画法（アルゴリズム入門 11）のメモ化と同じく、「覚えておくことで、同じ手間をくり返さない」考え方です。データが多いときほど、この差が大きくなります。
