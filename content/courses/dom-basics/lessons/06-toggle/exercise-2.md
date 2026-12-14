「メニュー・アクセス・営業時間」のタブを作りましょう。タブのボタン（class `tab-button`）を押したとき：

- そのボタンの `data-panel` に書かれた id のパネルだけを表示し、ほかのパネル（class `panel`）はすべて隠す
- 押したボタンの `aria-selected` を `"true"`、ほかのボタンを `"false"` にする
