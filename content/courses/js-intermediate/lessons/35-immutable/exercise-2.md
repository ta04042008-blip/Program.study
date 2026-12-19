ゲームの状態 `state`（`{ round, players }`。`players` は名前から点数へのオブジェクト）を変えずに、`players[name]` だけを `score` にした **新しい** 状態を返す関数 `withScore(state, name, score)` を作りましょう。`deepFreeze` は書いてあります。

- 元の `state` とその `players` は変えない（こおっていても動くこと）
- `round` などほかのプロパティはそのまま。まだいない名前なら、新しく加わる
- スプレッド `{ ...state }` と、計算したキー `[name]: score` を使う
