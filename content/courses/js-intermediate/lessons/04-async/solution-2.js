const PRICES = { apple: 120, bread: 180, milk: 200 };

async function getPrice(id) {
  await new Promise((resolve) => setTimeout(resolve, 50));
  if (!(id in PRICES)) {
    throw new Error("商品が見つかりません: " + id);
  }
  return PRICES[id];
}

async function totalPrice(ids) {
  let sum = 0;
  try {
    for (const id of ids) {
      sum += await getPrice(id);
    }
  } catch (e) {
    return null;
  }
  return sum;
}

totalPrice(["apple", "bread"]).then((sum) => console.log(sum));
