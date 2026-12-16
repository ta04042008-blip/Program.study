## プロパティのように見えるメソッド：get

長方形のクラスで「面積」を知りたいとき、メソッドなら `r.area()` と書きます。でも面積は幅と高さから決まる **性質** なので、`r.area` とプロパティのように書けると自然です。メソッドの前に **`get`** を付けると、そう書けるようになります。

```js
class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
  get area() {
    return this.width * this.height;
  }
}

const r = new Rectangle(3, 4);
console.log(r.area); // 12（() を付けない）
r.width = 10;
console.log(r.area); // 40（読むたびに計算される）
```

`get` を付けたメソッドを **ゲッター** といいます。読むたびに計算されるので、幅を変えると面積も変わります。

## 書きこむときに確かめる：set

**`set`** を付けたメソッド（**セッター**）は、プロパティに値を書きこんだときに呼ばれます。書きこまれた値が引数として渡されるので、**正しい値か確かめてから** 覚えておけます。

```js
class Person {
  constructor(name, age) {
    this.name = name;
    this.age = age; // ここでもセッターが呼ばれる
  }
  get age() {
    return this._age;
  }
  set age(value) {
    if (!Number.isInteger(value) || value < 0) {
      throw new Error("年齢は 0 以上の整数にしてください");
    }
    this._age = value;
  }
}

const p = new Person("さくら", 20);
p.age = 21;
console.log(p.age); // 21
try {
  p.age = -5;
} catch (e) {
  console.log(e.message); // 年齢は 0 以上の整数にしてください
}
console.log(p.age); // 21（おかしな値は書きこまれない）
```

実際の値は `_age` という別の名前のプロパティに入れています。セッターの中で `this.age = value` と書くと、またセッターが呼ばれて止まらなくなるからです。先頭の `_` は「クラスの中だけで使うので、外からさわらないでね」という目印としてよく使われます。

## クラスそのものに付けるメソッド：static

**`static`** を付けたメソッドは、作ったオブジェクトではなく **クラスそのもの** から呼びます。「別の形のデータからオブジェクトを作る」ときによく使います。

```js
class Point {
  constructor(x, y) {
    this.x = x;
    this.y = y;
  }
  static fromArray(values) {
    return new Point(values[0], values[1]);
  }
  static distance(a, b) {
    return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
  }
}

const p1 = Point.fromArray([0, 0]);
const p2 = new Point(3, 4);
console.log(Point.distance(p1, p2)); // 5
```

`Point.fromArray(...)` のように、**クラス名.メソッド名** で呼びます。`Math.sqrt` や `Number.isInteger`、`Array.isArray` も、同じようにクラス（や入れ物）に付いたメソッドです。
