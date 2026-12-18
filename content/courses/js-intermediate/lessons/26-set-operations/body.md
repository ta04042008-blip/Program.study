## 2 つの集まりをくらべる

2 つのクラスの名簿があるとします。

- 両方のクラブに入っている人は？（**共通部分**）
- どちらかに入っている人を、重なりなく全員集めると？（**和**）
- 片方にだけ入っている人は？（**差**）

このような「集まりどうしの計算」を **集合演算** といいます。レッスン 10 の `Set` を使うと、短く、速く書けます。

## 共通部分：has で調べる

`a` の要素のうち、`b` にも含まれるものを集めます。`b` を `Set` にしておけば、「含まれているか」は `has` ですぐに分かります。

```js
const art = ["Aoi", "Ren", "Mio"];
const music = ["Ren", "Kai", "Mio"];
const musicSet = new Set(music);
const both = art.filter((name) => musicSet.has(name));
console.log(both); // ["Ren", "Mio"]
```

## 和：Set に全部入れる

`Set` は同じ値を 1 つしか持たないので、両方の要素を全部入れるだけで、重なりのない集まりになります。入れた順番は保たれます。

```js
const all = new Set([...art, ...music]);
console.log([...all]); // ["Aoi", "Ren", "Mio", "Kai"]
```

## 差：has で「ない」ものを残す

`a` にあって `b` にないものは、共通部分の条件を反対にするだけです。

```js
const onlyArt = art.filter((name) => !musicSet.has(name));
console.log(onlyArt); // ["Aoi"]
```

## 配列の includes との違い

`music.includes(name)` でも同じ結果になります。でも `includes` は、配列を先頭から 1 つずつくらべます。`art` も `music` も 10 万人なら、くらべる回数は最大で 10 万 × 10 万 = 100 億回です。

`Set` を作るのは 10 万回の手間で、そのあとの `has` は 1 回ごとにほぼ一定の手間です。データが多いときは、先に `Set` にしておくのが大切です。

> 新しい JavaScript では、`Set` に `union` や `intersection` などのメソッドも加わりました。古いブラウザでは使えないことがあるので、このレッスンでは自分で書く方法を学びます。
