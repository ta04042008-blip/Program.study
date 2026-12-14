class InventoryError extends Error {
  constructor(message) {
    super(message);
    this.name = "InventoryError";
  }
}

class Inventory {
  constructor() {
    this.items = new Map();
  }
  add(name, count) {
    if (!Number.isInteger(count) || count <= 0) {
      throw new InventoryError("数量は 1 以上の整数にしてください");
    }
    this.items.set(name, this.count(name) + count);
  }
  count(name) {
    return this.items.get(name) ?? 0;
  }
}

const shop = new Inventory();
shop.add("りんご", 3);
shop.add("りんご", 2);
console.log(shop.count("りんご"));
