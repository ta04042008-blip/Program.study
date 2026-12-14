銀行口座のクラス `Account` が用意されています。これを受け継いで、入金するとポイントもたまる口座 `PointAccount` を作りましょう。

- `new PointAccount(owner)` で作り、`points` は最初 0
- `deposit(amount)` は、まず **親クラスの `deposit`** で入金し（`super.deposit(amount)`）、そのあと 100 円ごとに 1 ポイントを足す（`Math.floor(amount / 100)`）
- 入金額が正しくないときは、親クラスの `deposit` がエラーを投げるので、ポイントは増えない
