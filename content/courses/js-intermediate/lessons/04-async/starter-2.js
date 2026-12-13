const PRICES = { apple: 120, bread: 180, milk: 200 };

async function getPrice(id) {
  await new Promise((resolve) => setTimeout(resolve, 50));
  if (!(id in PRICES)) {
    throw new Error("商品が見つかりません: " + id);
  }
  return PRICES[id];
}

async function totalPrice(ids) {
  // getPrice を await しながら合計しましょう。エラーなら null を返します
}

totalPrice(["apple", "bread"]).then((sum) => console.log(sum));
