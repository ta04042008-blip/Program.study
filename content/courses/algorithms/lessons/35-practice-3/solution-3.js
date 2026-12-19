function minCoins(coins, amount) {
  const fewest = [0];
  for (let a = 1; a <= amount; a++) {
    fewest.push(amount + 1);
  }
  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
        fewest[a] = fewest[a - coin] + 1;
      }
    }
  }
  if (fewest[amount] > amount) {
    return -1;
  }
  return fewest[amount];
}

console.log(minCoins([1, 3, 4], 6));
