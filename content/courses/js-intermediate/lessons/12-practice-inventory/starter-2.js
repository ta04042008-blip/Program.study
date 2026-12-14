class InventoryError extends Error {
  constructor(message) {
    super(message);
    this.name = "InventoryError";
  }
}

class StockError extends InventoryError {
  constructor(name, needed, stock) {
    // メッセージを super に渡し、name・item・needed・stock を設定しましょう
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
    // 数量を確かめ、在庫が足りなければ StockError を投げましょう
  }
}

const shop = new Inventory();
shop.add("みかん", 2);
try {
  shop.remove("みかん", 5);
} catch (e) {
  console.log(e.message);
}
