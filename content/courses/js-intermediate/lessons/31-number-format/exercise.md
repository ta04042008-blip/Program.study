数を読みやすく表示する 2 つの関数を作りましょう。

- `formatPrice(n)`：3 けたごとにカンマを入れ、後ろに `" 円"` を付ける（`1234567` → `"1,234,567 円"`）。`toLocaleString("ja-JP")` を使う
- `formatOneDecimal(n)`：3 けたごとにカンマを入れ、小数をいつも 1 けたにする（`1234.56` → `"1,234.6"`、`1000000` → `"1,000,000.0"`）。`Intl.NumberFormat` に `minimumFractionDigits` と `maximumFractionDigits` を指定する
