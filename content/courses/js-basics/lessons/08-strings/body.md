## 文字列の長さ：length

文字列にも配列と同じように `length` があり、文字数を調べられます。

```js
const word = "JavaScript";
console.log(word.length); // 10
console.log(word[0]);     // J（0番目の文字）
```

## よく使う文字列の機能

文字列には便利な機能（**メソッド**）が用意されています。`文字列.メソッド名( )` の形で使います。

```js
const text = "Hello World";
console.log(text.toUpperCase());      // HELLO WORLD（大文字に）
console.log(text.toLowerCase());      // hello world（小文字に）
console.log(text.includes("World"));  // true（含まれているか）
console.log(text.slice(0, 5));        // Hello（0番目から5番目の手前まで）
```

> メソッドは元の文字列を書き換えません。結果は新しい文字列として返されるので、使うときは変数に入れるか、そのまま console.log などに渡します。

## 前後の空白を取り除く：trim

```js
const input = "   さくら  ";
console.log(input.trim()); // さくら
```

フォームの入力など、うっかり空白が入りやすいデータを扱うときに便利です。

## 文字列を分割する：split

`split` は、指定した区切り文字で文字列を分割し、**配列** を返します。

```js
const csv = "りんご,みかん,ぶどう";
const fruits = csv.split(",");
console.log(fruits);        // ["りんご", "みかん", "ぶどう"]
console.log(fruits.length); // 3
```
