function receipt(items) {
  const lines = [];
  let total = 0;
  // 商品ごとの行・区切り線・合計の行を lines に push しましょう
  return lines;
}

const lines = receipt([
  { name: "Coffee", price: 350, qty: 2 },
  { name: "Bagel", price: 280, qty: 1 }
]);
for (const line of lines) {
  console.log(line);
}
