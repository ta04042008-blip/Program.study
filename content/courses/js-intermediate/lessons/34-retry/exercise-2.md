`retry` に「待ち時間」を足した関数 `retryWithBackoff(task, times, firstDelay)` を作りましょう。

- 失敗したら、次に試す前に `await wait(delay)` で待つ。最初の `delay` は `firstDelay` で、待つたびに 2 倍にする（100 → 200 → 400 …）
- 最後の 1 回が失敗したあとは待たずに、最後のエラーを投げる
- 成功したら待たずにすぐ結果を返す
