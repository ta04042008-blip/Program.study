## クラスを受け継いで、違うところだけ書く

エラー処理の応用（JavaScript 中級 09）では、`extends Error` でエラーのクラスを受け継ぎました。自分で作ったクラスも、同じように受け継げます。

```js
class Animal {
  constructor(name) {
    this.name = name;
  }
  introduce() {
    return "私は" + this.name + "です";
  }
  speak() {
    return "……";
  }
}

class Dog extends Animal {
  speak() {
    return "ワン";
  }
}

const dog = new Dog("ポチ");
console.log(dog.introduce()); // 私はポチです
console.log(dog.speak());     // ワン
```

- `Dog` には `constructor` も `introduce` も書いていませんが、`Animal` から **受け継いで** 使えます。
- 受け継いだクラス（**子クラス**）で同じ名前のメソッドを書くと、元のクラス（**親クラス**）のメソッドを **上書き（オーバーライド）** できます。

## 子クラスの constructor

子クラスで新しいプロパティを足すときは、`constructor` を書いて、**最初に** `super(...)` で親クラスの constructor を呼びます。`super` より前に `this` を使うとエラーになります。

```js
class Cat extends Animal {
  constructor(name, color) {
    super(name);
    this.color = color;
  }
  speak() {
    return "ニャー";
  }
}

const cat = new Cat("タマ", "白");
console.log(cat.name + "・" + cat.color); // タマ・白
```

## super.メソッド()：親の処理を使って付け足す

上書きしたメソッドの中で `super.メソッド名()` と書くと、**親クラスのメソッド** を呼び出せます。親の処理を全部書き直さずに、付け足すだけで済みます。

```js
class Robot extends Animal {
  introduce() {
    return super.introduce() + "。よろしくお願いします";
  }
}

console.log(new Robot("R2").introduce()); // 私はR2です。よろしくお願いします
```

## 同じメソッド名で、まとめて扱う

親クラスが同じなら、どの子クラスのインスタンスも **同じメソッド名で** 呼び出せます。中身はそれぞれのクラスのものが使われます。

```js
const animals = [new Dog("ポチ"), new Cat("タマ", "白"), new Animal("なにか")];
for (const a of animals) {
  console.log(a.name + "：" + a.speak());
}
// ポチ：ワン
// タマ：ニャー
// なにか：……
```

受け継ぎは便利ですが、何段も重ねると、どのメソッドがどこで書かれているか追いにくくなります。「〜は…の一種」と自然に言えるときに使いましょう（犬は動物の一種）。
