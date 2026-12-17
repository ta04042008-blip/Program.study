割合を、文字の棒グラフつきで表示する関数 `percentBar(label, ratio)` を作りましょう。`ratio` は 0 以上 1 以下の数です。

戻り値は、次の 3 つをつないだ文字列です。

1. `label.padEnd(6)`
2. 棒：`"#"` を `Math.round(ratio * 10)` 個並べ、`padEnd(10, ".")` で 10 文字にそろえたもの、そのあとに空白 1 つ
3. 割合：`(ratio * 100).toFixed(1)` を `padStart(5)` でそろえ、最後に `"%"`

例：`percentBar("JS", 0.5)` は `"JS    #####.....  50.0%"`
