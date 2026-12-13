function restock(items, name, amount) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("数量が正しくありません");
  }
  const exists = items.filter((item) => item.name === name).length > 0;
  if (!exists) {
    throw new Error("商品が見つかりません");
  }
  return items.map((item) => {
    if (item.name === name) {
      return { name: item.name, price: item.price, stock: item.stock + amount };
    }
    return item;
  });
}

const items = [
  { name: "ノート", price: 150, stock: 12 },
  { name: "ペン", price: 100, stock: 3 },
  { name: "消しゴム", price: 80, stock: 0 }
];
console.log(restock(items, "ペン", 10));
console.log(items); // 元のデータが変わっていないか確認
