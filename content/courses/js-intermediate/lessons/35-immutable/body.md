## const でも中身は変えられる

`const` で作った変数には、別の値を代入し直せません。でも、オブジェクトの **中身** は変えられます。

```js
const user = { name: "あおい" };
user.name = "けん";
console.log(user.name); // けん
```

`const` が守るのは「変数がどのオブジェクトを指すか」だけで、オブジェクトそのものは守りません。

## Object.freeze：こおらせる

**`Object.freeze(obj)`** は、オブジェクトを「こおらせ」て、プロパティの書きかえ・追加・削除をできなくします。こおったオブジェクトへの書きかえは無視されます（厳格モードではエラーになります）。

```js
const point = Object.freeze({ x: 1, y: 2 });
point.x = 100;
point.z = 3;
console.log(point.x, point.z); // 1 undefined
console.log(Object.isFrozen(point)); // true
```

設定値や定数の表など、「途中で変わってはいけないもの」を守るのに使えます。

## freeze は浅い

`Object.freeze` がこおらせるのは、そのオブジェクトだけです。中に入っているオブジェクトや配列はこおりません。

```js
const config = Object.freeze({ sizes: [12, 14] });
config.sizes.push(16);
console.log(config.sizes); // [12, 14, 16]
```

28 の浅いコピーと同じで、中のものまで守るには、再帰で 1 つずつこおらせます。

## 変えずに、新しく作る

こおったデータを「変更」したいときは、元を変えずに、変えたいところだけ違う **新しいオブジェクト** を作ります。スプレッドで元をコピーし、変えるプロパティを後ろに書きます。

```js
const before = Object.freeze({ round: 1, done: false });
const after = { ...before, done: true };
console.log(before.done, after.done); // false true
```

中のオブジェクトを変えるときは、その中のオブジェクトも同じように新しく作ります。キーが変数に入っているときは、`{ [key]: value }` のように `[ ]` で囲みます（計算したキー）。

元のデータを変えないようにすると、「いつ・どこで変わったのか」を追いやすくなり、前の状態も残しておけます（元に戻す機能などに便利です）。

## まとめ

- `const` は変数を守るだけで、オブジェクトの中身は守らない
- `Object.freeze` でこおらせると、書きかえ・追加・削除ができなくなる。ただし浅い
- データを変えたいときは、スプレッドで変えたいところだけ違う新しいオブジェクトを作る
