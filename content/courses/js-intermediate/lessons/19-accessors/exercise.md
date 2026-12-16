温度を表すクラス `Temperature` を作りましょう。

- `constructor(celsius)`：摂氏の温度を `this.celsius` に入れる
- ゲッター `fahrenheit`：華氏の温度（`celsius * 9 / 5 + 32`）を返す
- セッター `fahrenheit`：華氏の温度を受け取り、摂氏（`(f - 32) * 5 / 9`）に直して `this.celsius` に入れる
- `static fromFahrenheit(f)`：華氏の温度から、新しい `Temperature` を作って返す
