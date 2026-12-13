買い物の合計金額を計算するプログラムを、3 つのファイルに分けて作ります。

- `prices.js`（読み取り専用）：品名と値段の対応を `export default` しています
- `cart.js`：品名の配列を受け取り、合計金額を返す関数 `total` を作って `export default` する（値段は `prices` から調べる）
- `main.js`：`cart.js` の関数を `import` して、`["りんご", "パン", "りんご"]` の合計を `bill` に入れる
