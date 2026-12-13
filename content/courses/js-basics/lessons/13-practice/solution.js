function lowStock(items, threshold) {
  return items.filter((item) => item.stock < threshold).map((item) => item.name);
}

const items = [
  { name: "ノート", price: 150, stock: 12 },
  { name: "ペン", price: 100, stock: 3 },
  { name: "消しゴム", price: 80, stock: 0 }
];
console.log(lowStock(items, 5));
