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
  top(n) {
    const list = [];
    for (const [item, amount] of this.amounts) {
      list.push({ item, amount });
    }
    list.sort((a, b) => {
      if (a.amount !== b.amount) {
        return b.amount - a.amount;
      }
      return a.item < b.item ? -1 : 1;
    });
    return list.slice(0, n);
  }
}

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function* orderFeed() {
  const orders = [
    { item: "coffee", qty: 2, price: 350 },
    { item: "bagel", qty: 1, price: 280 },
    { item: "coffee", qty: 0, price: 350 },
    { item: "tea", qty: 3, price: 300 }
  ];
  for (const order of orders) {
    await wait(100);
    yield order;
  }
}

async function collectOrders(source) {
  const stats = new OrderStats();
  let skipped = 0;
  for await (const order of source) {
    try {
      stats.add(order);
    } catch (e) {
      skipped++;
    }
  }
  return { stats, skipped };
}

collectOrders(orderFeed()).then((result) => {
  console.log(result.stats.top(2));
});
