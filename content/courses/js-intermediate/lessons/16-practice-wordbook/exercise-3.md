前の演習で作った `WordBook`（用意してあります）を使って、小テストの答えを採点する関数 `grade(book, answers)` を作りましょう。`answers` は `{ word, answer }`（単語と、学習者が書いた意味）の配列です。

- 答えの前後の空白を `trim()` で取り除き、単語帳の意味と同じなら正解
- 戻り値は `{ score: 正解の数, total: 問題の数, mistakes: まちがいの配列 }`
- `mistakes` には、まちがえた問題を答えの順に `{ word, answer, correct }` で入れる（`answer` は書いたまま、`correct` は単語帳の意味）
- 単語帳にない単語があれば `new WordBookError("「cat」は単語帳にありません")` のように投げる
