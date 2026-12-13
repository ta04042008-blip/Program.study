## スコープとは

変数には「使える範囲」があります。これを **スコープ** と呼びます。変数を宣言した場所によって、どこから使えるかが決まります。

## ブロックスコープ

`{ }` で囲まれた部分を **ブロック** と呼びます。`if` や `for`、関数の `{ }` もブロックです。
`let` や `const` で宣言した変数は、宣言したブロックの中でしか使えません。

```js
if (true) {
  const message = "こんにちは";
  console.log(message); // こんにちは
}
console.log(message); // エラー：message is not defined
```

## 外側の変数は内側から使える

外側のブロックで宣言した変数は、その内側にあるブロックや関数から使えます。

```js
const taxRate = 1.1;

function withTax(price) {
  return price * taxRate; // 外側の taxRate を使える
}

console.log(withTax(100)); // 110.00000000000001
```

逆に、関数の中で宣言した変数は、関数の外からは使えません。

```js
function greet() {
  const name = "さくら";
  return `こんにちは、${name}さん`;
}

console.log(greet()); // こんにちは、さくらさん
console.log(name);    // エラー：name is not defined
```

## 繰り返しの中で宣言すると…

`for` の `{ }` の中で宣言した変数は、**繰り返すたびに新しく作り直されます**。合計や個数を数える変数を中で宣言すると、毎回 0 に戻ってしまいます。

```js
for (let i = 1; i <= 3; i++) {
  let sum = 0;  // 毎回 0 から作り直される
  sum += i;
  console.log(sum); // 1, 2, 3（合計にならない）
}
```

> 合計や個数のように **繰り返しをまたいで使う変数は、繰り返しの前で宣言** します。一方、その場でしか使わない変数は、使う場所のなるべく近く（狭いスコープ）で宣言すると、うっかり書き換える事故を防げます。
