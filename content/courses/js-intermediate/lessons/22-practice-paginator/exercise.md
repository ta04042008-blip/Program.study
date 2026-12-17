配列をページに分けるクラス `Paginator` を作りましょう。

- `constructor(items, pageSize)`：`items` を `this.items`、`pageSize` を `this.pageSize` に入れる。`pageSize` が 1 以上の整数でなければ `new Error("1 ページの件数は 1 以上の整数にしてください")` を投げる
- ゲッター `pageCount`：ページの数（`items` が空なら `0`）
- `page(n)`：`n` ページ目（1 から数える）の項目を、新しい配列で返す。`n` が 1 より小さいか `pageCount` より大きければ空の配列
