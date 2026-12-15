商品名の配列 `names` を受け取り、それぞれの値段を `fetchPrice(name)` で調べて、**値段の配列**（`names` と同じ順番）を返す `async` 関数 `fetchAllPrices(names)` を作りましょう（`fetchPrice` は用意してあります。同時に調べている数の最大は、変数 `maxActive` に記録されます）。

- `Promise.all` を使って、すべての商品を **同時に** 調べ始める
- どれかが見つからなければ、そのエラーがそのまま伝わる（自分で受け止めなくてよい）
