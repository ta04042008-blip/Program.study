## 桁をそろえて表示する

時計の「9 時 5 分」は、`9:5` ではなく `09:05` と表示したいですね。表やレシートでも、数の桁がそろっていると読みやすくなります。このレッスンでは、文字列の長さをそろえるメソッドを使って、見やすい表示を作ります。

## padStart：前を埋めて長さをそろえる

`文字列.padStart(長さ, 埋める文字)` は、文字列が指定した長さになるまで、**前** に文字を足した新しい文字列を返します。埋める文字を省くと、空白で埋めます。

```js
console.log("5".padStart(2, "0"));   // 05
console.log("12".padStart(2, "0"));  // 12
console.log("[" + "7".padStart(4) + "]"); // [   7]
```

（空白が見えるように `[` と `]` で囲んで表示しています。）

すでに長さが足りていれば、何も足さずにそのまま返します（切り詰めはしません）。数に使うときは、先に `String(数)` で文字列にします。

```js
const minutes = 5;
console.log(String(minutes).padStart(2, "0")); // 05
```

## padEnd：後ろを埋める

`padEnd` は **後ろ** を埋めます。名前のように左にそろえたいものは `padEnd`、金額のように右にそろえたいものは `padStart` を使うと、表の列がそろいます。

```js
console.log("Tea".padEnd(8) + "|");    // Tea     |
console.log("Coffee".padEnd(8) + "|"); // Coffee  |
```

## repeat：同じ文字をくり返す

`文字列.repeat(回数)` は、その文字列を指定した回数つなげた文字列を返します。区切り線や、簡単な棒グラフに便利です。

```js
console.log("-".repeat(10)); // ----------
console.log("#".repeat(3));  // ###
```

## 組み合わせて表を作る

```js
const name = "Bagel";
const price = 280;
console.log(name.padEnd(8) + String(price).padStart(5)); // Bagel     280
```

`toFixed`（JavaScript 入門 14）で小数の桁をそろえてから `padStart` すると、小数点の位置もそろいます。

```js
console.log("[" + (3.5).toFixed(1).padStart(5) + "]");   // [  3.5]
console.log("[" + (12.25).toFixed(1).padStart(5) + "]"); // [ 12.3]
```

> 注意：`padStart` や `padEnd` は **文字の数** で長さを数えます。漢字やかなは、等幅のフォントでも半角の 2 文字分の幅で表示されることが多いため、日本語をまぜると列がずれることがあります。この演習では、英字の名前でそろえます。
