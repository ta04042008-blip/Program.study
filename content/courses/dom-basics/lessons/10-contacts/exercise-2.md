絞り込みを付けましょう（演習 1 の追加の処理は用意してあります）。関数 `applyFilter()` を完成させ、次の 3 か所から呼びます。

- `applyFilter()`：`#filter` の文字（前後の空白を除く）を含まない `li` は `hidden` にし、含む `li` は表示する。`#contact-count` には **表示されている** `li` の数を `"2 件"` のように表示する
- `#filter` の `input` イベントで `applyFilter` を呼ぶ
- `#filter` で **Escape** キーが押されたら、`#filter` を空にしてから `applyFilter()` を呼ぶ
- 連絡先を追加したあとにも `applyFilter()` を呼ぶ（ここは書いてあります）
