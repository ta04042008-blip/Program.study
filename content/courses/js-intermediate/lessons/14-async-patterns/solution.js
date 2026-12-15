// 商品の値段を、時間をかけて調べる関数（用意されたもの）
const prices = { apple: 120, bread: 180, milk: 200, egg: 250 };
let active = 0;
let maxActive = 0;
function fetchPrice(name) {
  active++;
  maxActive = Math.max(maxActive, active);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      active--;
      if (prices[name] === undefined) {
        reject(new Error(name + " は見つかりません"));
      } else {
        resolve(prices[name]);
      }
    }, 100);
  });
}

async function fetchAllPrices(names) {
  return Promise.all(names.map((name) => fetchPrice(name)));
}

fetchAllPrices(["apple", "milk"]).then((list) => console.log(list));
