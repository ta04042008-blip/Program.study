数値 `value` を、`min` 以上 `max` 以下の範囲におさめて返す関数 `clamp(value, min, max)` を、`Math.max` と `Math.min` を使って作りましょう。

- 範囲内ならそのまま：`clamp(5, 0, 10)` → `5`
- 小さすぎたら `min`：`clamp(-3, 0, 10)` → `0`
- 大きすぎたら `max`：`clamp(15, 0, 10)` → `10`
