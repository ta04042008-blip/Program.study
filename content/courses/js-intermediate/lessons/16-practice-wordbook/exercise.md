単語帳のクラス `WordBook` を作りましょう（`WordBookError` は用意してあります）。

- `constructor()`：単語（キー）と意味（値）を入れる `Map` を `this.words` に用意する
- `add(word, meaning)`：単語を登録する
  - `word` か `meaning` が文字列でないか空の文字列 `""` なら `new WordBookError("単語と意味は空でない文字列にしてください")` を投げる
  - すでに登録されている単語なら `new WordBookError("「apple」はもう登録されています")` のように投げる（意味は書きかえない）
- `meaning(word)`：単語の意味を返す。登録されていなければ `null`
- `size()`：登録した単語の数を返す
