class OrderStats {
  constructor() {
    this.amounts = new Map();
    this.count = 0;
  }
  add(order) {
    if (!Number.isInteger(order.qty) || order.qty < 1) {
      throw new Error("数量は 1 以上の整数にしてください");
    }
    const amount = order.qty * order.price;
    this.amounts.set(order.item, (this.amounts.get(order.item) || 0) + amount);
    this.count++;
  }
  amountOf(item) {
    return this.amounts.get(item) || 0;
  }
}

const stats = new OrderStats();
stats.add({ item: "coffee", qty: 2, price: 350 });
console.log(stats.amountOf("coffee"));
