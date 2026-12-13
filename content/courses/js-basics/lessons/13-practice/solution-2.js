function inventoryValue(items) {
  return items.reduce((sum, item) => sum + item.price * item.stock, 0);
}

const items = [
  { name: "ノート", price: 150, stock: 12 },
  { name: "ペン", price: 100, stock: 3 },
  { name: "消しゴム", price: 80, stock: 0 }
];
console.log(inventoryValue(items));
