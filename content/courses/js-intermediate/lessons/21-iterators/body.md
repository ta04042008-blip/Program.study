## for...of で回せるもの

`for...of` は、配列・文字列・`Map`・`Set`・ジェネレータなど、いろいろなものを回せます。これらはすべて、**同じ決まり（イテレータの仕組み）** にしたがっているからです。決まりを知れば、自分で作ったクラスも `for...of` で回せるようになります。

## イテレータの決まり

決まりは 2 つです。

1. `for...of` で回したいオブジェクトは、`[Symbol.iterator]()` という名前のメソッドを持つ
2. そのメソッドは、`next()` を持つオブジェクト（**イテレータ**）を返す。`next()` は呼ばれるたびに `{ value: 次の値, done: false }` を、もう値がなければ `{ value: undefined, done: true }` を返す

`Symbol.iterator` は、この決まりのために JavaScript が用意している特別な名前です。`[ ]` で囲んで、メソッドの名前として使います。

```js
const arr = ["a", "b"];
const it = arr[Symbol.iterator]();
console.log(it.next().value); // a
console.log(it.next().value); // b
console.log(it.next().done);  // true
```

配列も、この決まりにしたがっていることが分かります。

## 自分のクラスを回せるようにする

1 から `n` まで数える `Counter` クラスを、`for...of` で回せるようにしてみます。

```js
class Counter {
  constructor(n) {
    this.n = n;
  }
  [Symbol.iterator]() {
    let current = 0;
    const n = this.n;
    return {
      next() {
        current++;
        if (current > n) {
          return { value: undefined, done: true };
        }
        return { value: current, done: false };
      }
    };
  }
}

const result = [];
for (const x of new Counter(3)) {
  result.push(x);
}
console.log(result); // [1, 2, 3]
console.log([...new Counter(4)]); // [1, 2, 3, 4]
```

`[Symbol.iterator]()` を呼ぶたびに新しい `current` が作られる（クロージャ、JavaScript 中級 18）ので、同じ `Counter` を何度回しても、毎回 1 から数えます。スプレッド構文 `[...]` も、この決まりを使って値を取り出しています。

## ジェネレータで短く書く

ジェネレータ（JavaScript 中級 20）は、呼ぶとイテレータを返す関数です。そこで、`[Symbol.iterator]` をジェネレータにすると、`next()` を自分で書かずに済みます。メソッドをジェネレータにするときは、名前の前に `*` を付けます。

```js
class Counter2 {
  constructor(n) {
    this.n = n;
  }
  *[Symbol.iterator]() {
    for (let i = 1; i <= this.n; i++) {
      yield i;
    }
  }
}

console.log([...new Counter2(3)]); // [1, 2, 3]
```

ふだんはジェネレータで書くほうが短くて分かりやすいです。でも、`for...of` やスプレッド構文の裏では、いつも `next()` が呼ばれていることを知っておくと、エラーが起きたときに原因を考えやすくなります。
