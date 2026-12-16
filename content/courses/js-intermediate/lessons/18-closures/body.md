## 関数を返す関数

JavaScript 入門 15 で、関数も「値」として変数に入れたり、引数として渡したりできることを学びました。関数は、関数の **戻り値** にすることもできます。

```js
function makeGreeter(greeting) {
  return (name) => greeting + "、" + name + "さん";
}

const hello = makeGreeter("こんにちは");
const night = makeGreeter("こんばんは");
console.log(hello("さくら")); // こんにちは、さくらさん
console.log(night("ゆうと")); // こんばんは、ゆうとさん
```

不思議なのは、`makeGreeter` の実行がとっくに終わったあとでも、返された関数が `greeting` を使えていることです。

## クロージャ：作られた場所の変数を覚えている

関数は、**自分が作られた場所から見える変数** を覚えています。この仕組み（と、変数を覚えている関数）を **クロージャ** と呼びます。`hello` は「こんにちは」の入った `greeting` を、`night` は「こんばんは」の入った `greeting` を、それぞれ覚えています。

覚えているのは値のコピーではなく **変数そのもの** なので、あとから書きかえることもできます。

```js
function makeCounter() {
  let count = 0;
  return () => {
    count++;
    return count;
  };
}

const a = makeCounter();
const b = makeCounter();
console.log(a()); // 1
console.log(a()); // 2
console.log(b()); // 1（b は別の count を持っている）
```

`makeCounter` を呼ぶたびに新しい `count` が作られるので、`a` と `b` のカウントはまじりません。

## 外から書きかえられない変数

`count` は `makeCounter` の中の変数なので、外から `count = 100` のように書きかえることはできません。数を変えられるのは、返された関数を通したときだけです。こうして **大事なデータを関数の中に閉じ込める** と、思わぬところで書きかえられる心配がなくなります。

いくつかの操作をまとめて返したいときは、関数を入れたオブジェクトを返します。

```js
function makeWallet(start) {
  let money = start;
  return {
    pay(price) {
      if (price > money) {
        return false;
      }
      money -= price;
      return true;
    },
    balance() {
      return money;
    }
  };
}

const wallet = makeWallet(500);
console.log(wallet.pay(300)); // true
console.log(wallet.pay(300)); // false（残りが足りない）
console.log(wallet.balance()); // 200
console.log(wallet.money);     // undefined（外からは見えない）
```

## 関数を受け取って、新しい関数を返す

クロージャを使うと、ある関数に **はたらきを足した新しい関数** を作れます。たとえば、呼ばれた回数を数える関数です。

```js
function withCount(fn) {
  let calls = 0;
  const wrapped = (...args) => {
    calls++;
    return fn(...args);
  };
  wrapped.calls = () => calls;
  return wrapped;
}

const add = withCount((x, y) => x + y);
console.log(add(1, 2)); // 3
console.log(add(5, 5)); // 10
console.log(add.calls()); // 2
```

`(...args)` で受け取った引数を、`fn(...args)` でそのまま元の関数に渡しています（JavaScript 中級 02 の残余引数とスプレッド構文）。
