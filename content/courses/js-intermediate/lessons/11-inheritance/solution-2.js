class Account {
  constructor(owner) {
    this.owner = owner;
    this.balance = 0;
  }
  deposit(amount) {
    if (!(amount > 0)) {
      throw new Error("入金額は 0 より大きくしてください");
    }
    this.balance += amount;
  }
}

class PointAccount extends Account {
  constructor(owner) {
    super(owner);
    this.points = 0;
  }
  deposit(amount) {
    super.deposit(amount);
    this.points += Math.floor(amount / 100);
  }
}

const account = new PointAccount("さくら");
account.deposit(350);
console.log(account.balance + "円・" + account.points + "ポイント");
