クイズの 1 問目を表示して、答えられるようにしましょう。データ `quiz` と、問題を表示する関数 `showQuestion()` の前半は用意してあります。

**showQuestion()** — 今の問題（`quiz[current]`）の選択肢ごとに、class `choice` のボタンを作って `#choices` に追加する。ボタンを押したら、その選択肢の番号で `answer(番号)` を呼び出す。

**answer(i)** — 選んだ番号 `i` が正解（`answer`）なら、`score` を 1 増やして `#feedback` を `正解！` にする。ちがえば `ざんねん！ 正解は「7」` のように正解の選択肢を表示する。どちらの場合も、すべての選択肢のボタンを `disabled` にして押せなくし、`#next` を表示する（`hidden` を `false` に）。
