function restock(items, name, amount) {
  // ここに処理を書きましょう
}

const items = [
  { name: "ノート", price: 150, stock: 12 },
  { name: "ペン", price: 100, stock: 3 },
  { name: "消しゴム", price: 80, stock: 0 }
];
console.log(restock(items, "ペン", 10));
console.log(items); // 元のデータが変わっていないか確認
