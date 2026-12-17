function receipt(items) {
  const lines = [];
  let total = 0;
  for (const item of items) {
    const subtotal = item.price * item.qty;
    total += subtotal;
    lines.push(item.name.padEnd(10) + String(subtotal).padStart(6));
  }
  lines.push("-".repeat(16));
  lines.push("TOTAL".padEnd(10) + String(total).padStart(6));
  return lines;
}

const lines = receipt([
  { name: "Coffee", price: 350, qty: 2 },
  { name: "Bagel", price: 280, qty: 1 }
]);
for (const line of lines) {
  console.log(line);
}
