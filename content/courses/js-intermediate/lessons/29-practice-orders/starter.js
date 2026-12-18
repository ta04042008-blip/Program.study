class OrderStats {
  constructor() {
    this.amounts = new Map();
    this.count = 0;
  }
  add(order) {
    // qty を確かめてから、売り上げと count を増やしましょう
  }
  amountOf(item) {
    return 0;
  }
}

const stats = new OrderStats();
stats.add({ item: "coffee", qty: 2, price: 350 });
console.log(stats.amountOf("coffee"));
