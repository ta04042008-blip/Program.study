## 単語帳を作る

この総合演習では、英単語とその意味を覚えておく **単語帳** の中身を作ります。登録した単語は JSON の文字列にして保存し、あとで元に戻せるようにします。

| 使うもの | どこで習ったか |
| --- | --- |
| クラス（`class`・`constructor`・メソッド） | JavaScript 中級 03 |
| 独自のエラー（`extends Error`）・`instanceof` | JavaScript 中級 09 |
| `Map`（単語 → 意味）と `for...of` での取り出し | JavaScript 中級 10 |
| `JSON.stringify` / `JSON.parse` | JavaScript 中級 15 |

## 全体の設計

- `WordBookError`：単語帳のエラー
- `WordBook` クラス：単語を `Map` で持つ
  - `add(word, meaning)`：登録。空の文字列や、すでにある単語なら `WordBookError`
  - `meaning(word)`：意味を返す（ない単語は `null`）
  - `size()`：登録した単語の数
  - `save()`：JSON の文字列にする
- `loadWordBook(text)`：保存した文字列から単語帳を作り直す。壊れていれば `WordBookError`
- `grade(book, answers)`：小テストの答えを採点する

## Map は JSON にそのまま変換できない

`Map` を `JSON.stringify` に渡しても、中身は保存されません。

```js
const words = new Map();
words.set("apple", "りんご");
console.log(JSON.stringify(words)); // {}
```

そこで、`for...of` で取り出して、**オブジェクトの配列** に作り直してから変換します。

```js
const list = [];
for (const [word, meaning] of words) {
  list.push({ word, meaning });
}
console.log(JSON.stringify(list)); // [{"word":"apple","meaning":"りんご"}]
```

`{ word, meaning }` は `{ word: word, meaning: meaning }` の省略形です。戻すときは、配列の 1 つずつを `add` で登録し直せば、`add` の中の確認もそのまま使えます。

## 保存データを信用しすぎない

保存した文字列は、書きかえられたり、途中で切れたりしているかもしれません。`JSON.parse` のエラーや、配列でないデータは **単語帳のエラー** に置きかえて投げると、使う側は `WordBookError` だけを気にすればよくなります。

```js
class WordBookError extends Error {
  constructor(message) {
    super(message);
    this.name = "WordBookError";
  }
}

function parseList(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    throw new WordBookError("保存データが壊れています");
  }
  return data;
}

try {
  parseList("[{\"word\":");
} catch (e) {
  console.log(e instanceof WordBookError); // true
  console.log(e.message);                  // 保存データが壊れています
}
```

## 文字列の前後の空白

小テストでは、答えの前後に空白が入ってしまうことがあります。`trim()` で取り除いてからくらべると、空白だけの違いで不正解になりません。

```js
console.log(" りんご ".trim() === "りんご"); // true
```
