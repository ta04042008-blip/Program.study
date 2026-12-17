重みつきグラフ `graph`（駅名 → `[となりの駅, 時間]` の配列）で、`from` から `to` までの最短時間を返す関数 `shortestTime(graph, from, to)` を作りましょう。たどり着けなければ `-1`、`from` と `to` が同じなら `0` を返します。

- ダイクストラ法を使う。時間は駅名をキーにしたオブジェクト `dist` に記録する
- 二分ヒープの `heapPush(heap, [時間, 駅])` と `heapPop(heap)`、重みつきグラフを作る `buildWeightedGraph(edges)` は用意してあります
