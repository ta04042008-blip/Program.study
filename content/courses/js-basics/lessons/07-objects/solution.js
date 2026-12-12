function totalPrice(items) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

const cart = [
  { name: "ノート", price: 150, quantity: 2 },
  { name: "消しゴム", price: 80, quantity: 1 }
];
console.log(totalPrice(cart));
