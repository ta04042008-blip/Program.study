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
    // 数量を確かめてから、在庫を増やしましょう
  }
  count(name) {
    // ない商品は 0 を返しましょう
  }
}

const shop = new Inventory();
shop.add("りんご", 3);
shop.add("りんご", 2);
console.log(shop.count("りんご"));
