## 決まった間隔でくり返す：setInterval

時計やストップウォッチのように、画面を **一定の時間ごとに** 書きかえたいときは `setInterval(関数, ミリ秒)` を使います。指定したミリ秒ごとに、関数がくり返し呼ばれます（1000 ミリ秒 = 1 秒）。

```js
let seconds = 0;
const id = setInterval(() => {
  seconds++;
  document.querySelector("#clock").textContent = seconds + " 秒";
}, 1000);
```

`setInterval` は、そのタイマーを表す **番号（ID）** を返します。止めるときに使うので、変数に入れておきます。

## タイマーを止める：clearInterval

`clearInterval(ID)` で、くり返しを止められます。

```js
document.querySelector("#stop").addEventListener("click", () => {
  clearInterval(id);
});
```

止めたあとにもう一度動かしたいときは、また `setInterval` を呼びます。そのとき新しい ID が返るので、変数を書きかえておきます。

## 二重に動かさない

スタートボタンを 2 回押すと、`setInterval` が 2 回呼ばれ、**タイマーが 2 つ** 動いてしまいます。数が 2 倍の速さで進むうえ、`clearInterval` では最後の 1 つしか止められません。

そこで、動いているタイマーの ID を変数に入れておき、動いていないときは `null` にしておきます。スタートのときに `null` でなければ、何もしないようにします。

```js
let timerId = null;

function start() {
  if (timerId !== null) {
    return; // もう動いている
  }
  timerId = setInterval(tick, 100);
}

function stop() {
  clearInterval(timerId);
  timerId = null;
}
```

## 小数 1 桁で表示する

0.1 秒ごとに進むストップウォッチでは、「0.1 秒が何回たったか」を整数で数えておき、表示するときに 10 で割ります。小数を足し続けると、`0.1 + 0.2` が `0.30000000000000004` になるような誤差がたまるからです（JavaScript 入門 14）。表示の桁は `toFixed(1)` でそろえます。

```js
const tenths = 23;
console.log((tenths / 10).toFixed(1)); // 2.3
console.log((10 / 10).toFixed(1));     // 1.0
```

## タイマーは正確ではない

`setInterval(tick, 100)` は「100 ミリ秒 **以上** たったら呼ぶ」という意味で、ほかの処理が重いと少し遅れます。正確な時間が必要なときは、`Date.now()`（今の時刻のミリ秒）との差で計算します。このレッスンでは、数える方法で作ります。
