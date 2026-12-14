class InventoryError extends Error {
  constructor(message) {
    super(message);
    this.name = "InventoryError";
  }
}

class StockError extends InventoryError {
  constructor(name, needed, stock) {
    super(name + "の在庫が足りません（必要 " + needed + "・在庫 " + stock + "）");
    this.name = "StockError";
    this.item = name;
    this.needed = needed;
    this.stock = stock;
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
  remove(name, count) {
    if (!Number.isInteger(count) || count <= 0) {
      throw new InventoryError("数量は 1 以上の整数にしてください");
    }
    const stock = this.count(name);
    if (count > stock) {
      throw new StockError(name, count, stock);
    }
    if (count === stock) {
      this.items.delete(name);
    } else {
      this.items.set(name, stock - count);
    }
  }
}

const shop = new Inventory();
shop.add("みかん", 2);
try {
  shop.remove("みかん", 5);
} catch (e) {
  console.log(e.message);
}
