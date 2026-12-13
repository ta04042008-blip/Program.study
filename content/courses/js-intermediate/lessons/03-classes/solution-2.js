class BankAccount {
  constructor(owner) {
    this.owner = owner;
    this.balance = 0;
  }

  deposit(amount) {
    if (amount <= 0) {
      throw new Error("金額は 1 円以上にしてください");
    }
    this.balance += amount;
    return this.balance;
  }

  withdraw(amount) {
    if (amount > this.balance) {
      throw new Error("残高が足りません");
    }
    this.balance -= amount;
    return this.balance;
  }
}

const account = new BankAccount("Aki");
console.log(account.owner, account.balance);
console.log(account.deposit(1000));
console.log(account.withdraw(300));
