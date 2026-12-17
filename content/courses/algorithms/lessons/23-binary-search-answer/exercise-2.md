荷物の重さの配列 `weights` を、並んだ順番のまま `days` 日以内に運ぶのに必要な、1 日あたりの最小の容量を返す関数 `minCapacity(weights, days)` を作りましょう。

- 容量 `capacity` で `days` 日以内に運べるかを調べる関数 `canShip(weights, capacity, days)` は用意してあります（`capacity` がいちばん重い荷物以上のときに使えます）
- 範囲の下はいちばん重い荷物、上は重さの合計。この範囲で、`canShip` が `true` になる最小の容量を二分探索する
- 容量を 1 ずつ試すと、`canShip` を呼ぶ回数が多すぎて不合格になります
- `weights` は空でなく、`days` は 1 以上とする
