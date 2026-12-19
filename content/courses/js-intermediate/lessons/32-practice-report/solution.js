function totals(sales) {
  const result = new Map();
  for (const sale of sales) {
    const before = result.get(sale.name) ?? 0;
    result.set(sale.name, before + sale.price * sale.qty);
  }
  return result;
}

const sales = [
  { name: "りんご🍎", price: 150, qty: 10 },
  { name: "みかん", price: 80, qty: 25 },
  { name: "りんご🍎", price: 150, qty: 4 }
];
console.log(totals(sales));
