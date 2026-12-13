function addItem(cart, item) {
  if (cart.includes(item)) {
    return [...cart];
  }
  return [...cart, item];
}

const cart = ["パン", "牛乳"];
console.log(addItem(cart, "卵"));
console.log(cart);
