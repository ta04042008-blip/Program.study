メニュー `#menu` を ↑ ↓ キーで選べるようにしましょう。最初は 1 つ目（カレー）が選ばれています。

- `#menu` の `keydown` で、**ArrowDown** なら次の項目、**ArrowUp** なら前の項目を選ぶ。端より先には進まない
- 選んだ `li` だけにクラス `selected` を付け、`aria-selected` を `"true"` に、ほかは `"false"` にする
- 矢印キーのときは `event.preventDefault()` で既定の動作（スクロール）を止める
