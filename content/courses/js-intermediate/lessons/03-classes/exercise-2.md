銀行口座を表すクラス `BankAccount` を作りましょう。

- `new BankAccount(owner)` で、`owner`（名義）と `balance`（残高、最初は `0`）を持つインスタンスを作ります。
- `deposit(amount)` は残高に `amount` を加え、加えたあとの残高を返します。`amount` が 0 以下なら `throw new Error("金額は 1 円以上にしてください")` を投げます。
- `withdraw(amount)` は残高から `amount` を引き、引いたあとの残高を返します。残高が足りなければ `throw new Error("残高が足りません")` を投げ、残高は変えません。
