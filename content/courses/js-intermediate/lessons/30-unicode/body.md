## 絵文字の length は 2

文字列の `length` は、いつも見た目の文字数と同じとは限りません。

```js
console.log('ねこ'.length); // 2
console.log('😀'.length); // 2
```

JavaScript の文字列は、**UTF-16** という形で、16 ビットの「単位」を並べて文字を表しています。ひらがなや英字は 1 単位ですが、絵文字や一部の漢字は 2 単位（**サロゲートペア**）で表されます。`length` は単位の数なので、絵文字は 2 と数えられます。

## 1 文字ずつに分ける

`for...of` とスプレッド `[...文字列]` は、単位ではなく **1 文字ずつ** に分けてくれます。

```js
const text = 'ねこ😀';
console.log([...text].length); // 3
for (const ch of text) {
  console.log(ch);
}
// ねこ😀 が 1 文字ずつ、3 行に表示される
```

一方で `split('')` や `text[i]` は単位ごとに分けるので、絵文字が半分に割れてしまいます。

```js
const parts = '😀'.split('');
console.log(parts.length); // 2
```

文字を数える・逆にする・切り詰めるときは、まず `[...text]` で配列にしてから処理するのが安全です。

## 文字の番号：codePointAt と String.fromCodePoint

どの文字にも、Unicode で決められた番号（**コードポイント**）があります。

```js
console.log('A'.codePointAt(0)); // 65
console.log('あ'.codePointAt(0)); // 12354
console.log('😀'.codePointAt(0)); // 128512
console.log(String.fromCodePoint(12354)); // あ
```

`codePointAt(0)` は、先頭の文字の番号を返します。絵文字でも 1 つの番号になります。`String.fromCodePoint(番号)` は、その逆で番号から文字を作ります。

## 1 文字に見えても、いくつかの文字でできているもの

家族の絵文字 👨‍👩‍👧 や国旗などは、いくつかの文字をつないで 1 つに見せています。そのため `[...text]` でも 1 文字にはなりません。この講座ではここまでは扱いませんが、「見た目の 1 文字」と「文字列の中の文字」はずれることがある、と覚えておきましょう。

## まとめ

- `length` は UTF-16 の単位の数。絵文字などは 2 と数えられる
- `for...of` と `[...text]` は 1 文字ずつに分ける。`split('')` と `text[i]` は単位ごと
- `codePointAt(0)` で文字の番号、`String.fromCodePoint` で番号から文字
