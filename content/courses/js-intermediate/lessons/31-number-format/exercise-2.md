割合をパーセントで表示する関数 `percent(part, total)` を作りましょう。

- `part / total` を、`Intl.NumberFormat` の `style: "percent"` で表示する。小数は 1 けたまで（`maximumFractionDigits: 1`）
- `percent(1, 8)` → `"12.5%"`、`percent(1, 3)` → `"33.3%"`、`percent(3, 3)` → `"100%"`
- `total` が `0` のときは割れないので `"-"` を返す
