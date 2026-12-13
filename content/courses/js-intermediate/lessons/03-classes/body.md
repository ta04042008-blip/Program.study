## 同じ形のオブジェクトをたくさん作る

ゲームのキャラクターや銀行口座のように、**同じ形（同じプロパティと同じ操作）** のオブジェクトをいくつも作りたいことがあります。そのための設計図が **クラス** です。

```js
class Counter {
  constructor(start) {
    this.count = start; // 作るときに一度だけ実行される
  }

  increment() {
    this.count++;
    return this.count;
  }
}

const a = new Counter(0);
const b = new Counter(10);
a.increment();
a.increment();
console.log(a.count); // 2
console.log(b.increment()); // 11
```

- `class 名前 { ... }` でクラスを定義します。クラス名は大文字で始めるのが慣例です。
- `new クラス名(引数)` で、設計図から実際のオブジェクトを作ります。作られたオブジェクトを **インスタンス** といいます。
- `a` と `b` は別々のインスタンスなので、`count` もそれぞれ別に持っています。

## constructor と this

`constructor` は、`new` でインスタンスを作るときに自動で呼ばれる特別なメソッドです。**コンストラクタ** とも呼び、最初の状態を準備するのに使います。

クラスの中の `this` は「そのインスタンス自身」を指します。`this.count = start;` は「このインスタンスの count プロパティに start を入れる」という意味です。

## メソッドを定義する

クラスの中に `名前() { ... }` と書くと、すべてのインスタンスで使えるメソッドになります。メソッドの中でも `this` を使って、自分のプロパティを読んだり変えたりできます。

```js
class Rect {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }

  area() {
    return this.width * this.height;
  }
}

const r = new Rect(3, 4);
console.log(r.area()); // 12
```

> クラスを使うと「データ」と「そのデータを扱う操作」を 1 つにまとめられます。プログラムが大きくなっても、どこに何が書いてあるかわかりやすくなります。
