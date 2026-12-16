## 回文：前から読んでも後ろから読んでも同じ

「しんぶんし」や「level」のように、前から読んでも後ろから読んでも同じになる言葉を **回文** といいます。文字列が回文かどうかを調べてみましょう。

## 両端から 2 本の指でくらべる

左の指を先頭、右の指を最後に置き、指さした文字が同じかどうかをくらべます。同じなら両方の指を 1 つずつ内側へ動かし、ちがえばその時点で「回文ではない」と分かります。指がすれちがったら、すべての組が同じだったので回文です。

```js
function isPalindromeSimple(text) {
  let left = 0;
  let right = text.length - 1;
  while (left < right) {
    if (text[left] !== text[right]) {
      return false;
    }
    left++;
    right--;
  }
  return true;
}

console.log(isPalindromeSimple("しんぶんし")); // true
console.log(isPalindromeSimple("level"));     // true
console.log(isPalindromeSimple("hello"));     // false
```

5 文字なら、くらべるのは「し と し」「ん と ん」の 2 回だけです。真ん中の文字は相手がいないので、くらべる必要がありません。長さ n の文字列なら、くらべる回数は多くても n ÷ 2 回です。このように、両端から 2 つの位置を動かしていく方法を **2 つのポインタ**（ツーポインタ）と呼ぶことがあります。

## 空白や大文字小文字を気にしない

「Step on no pets」は、空白を除いて小文字にそろえると「steponnopets」で、回文です。最初に `toLowerCase()` で小文字にそろえ、くらべる前に **空白なら指を進めて飛ばす** ようにすれば、新しい文字列を作らずに調べられます。

```js
const text = "Step on no pets".toLowerCase();
console.log(text);         // step on no pets
console.log(text[4] === " "); // true
```

## アナグラム：同じ文字の並べかえ

「listen」と「silent」のように、文字を並べかえると同じになる 2 つの言葉を **アナグラム** といいます。

すべての並べ方を試すと、5 文字で 120 通り、10 文字で 362 万通り以上にもなり、とても間に合いません。代わりに、**それぞれの文字が何回出てくるか** をくらべます。回数がすべて同じなら、並べかえて同じ言葉にできます。

文字の回数は、アルゴリズム入門 14 と同じようにオブジェクトで数えられます。

```js
const counts = {};
for (const c of "banana") {
  if (counts[c] === undefined) {
    counts[c] = 0;
  }
  counts[c]++;
}
console.log(counts["a"]); // 3
console.log(counts["n"]); // 2
```

`for...of` は文字列にも使えて、1 文字ずつ取り出せます。

## 足して、引いて、ゼロになるか

2 つ目の言葉では、反対に回数を **1 つずつ引いて** いきます。1 つ目の言葉に出てこない文字（`undefined`）が来たり、引きすぎて 0 より小さくなったりしたら、アナグラムではありません。2 つの言葉の長さが同じなら、最後まで引けたとき、すべての回数がちょうど 0 になっています。

長さが同じ n 文字の 2 つの言葉なら、見る回数は 2n 回ほどで済みます。
