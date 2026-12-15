function greedyCoins(amount, coins) {
  const used = [];
  let rest = amount;
  for (const coin of coins) {
    while (rest >= coin) {
      rest -= coin;
      used.push(coin);
    }
  }
  if (rest !== 0) {
    return null;
  }
  return used;
}

console.log(greedyCoins(68, [500, 100, 50, 10, 5, 1]));
