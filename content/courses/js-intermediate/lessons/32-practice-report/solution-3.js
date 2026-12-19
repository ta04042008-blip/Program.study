function totals(sales) {
  const result = new Map();
  for (const sale of sales) {
    const before = result.get(sale.name) ?? 0;
    result.set(sale.name, before + sale.price * sale.qty);
  }
  return result;
}

const percentFormat = new Intl.NumberFormat("ja-JP", { style: "percent", maximumFractionDigits: 1 });

function formatRow(name, amount, total, width) {
  const length = [...name].length;
  let padding = "";
  if (length < width) {
    padding = " ".repeat(width - length);
  }
  let share = "-";
  if (total !== 0) {
    share = percentFormat.format(amount / total);
  }
  return name + padding + " | " + amount.toLocaleString("ja-JP") + " 円 | " + share;
}

function report(sales, width) {
  const map = totals(sales);
  let total = 0;
  for (const amount of map.values()) {
    total += amount;
  }
  const rows = [...map].sort((a, b) => b[1] - a[1]);
  return rows.map((row) => formatRow(row[0], row[1], total, width));
}

const sales = [
  { name: "りんご🍎", price: 150, qty: 10 },
  { name: "みかん", price: 80, qty: 25 },
  { name: "りんご🍎", price: 150, qty: 4 }
];
for (const line of report(sales, 6)) {
  console.log(line);
}
