function minCoins(amount, coins) {
  const table = [0];
  for (let i = 1; i <= amount; i++) {
    let best = -1;
    // それぞれの硬貨 c について、table[i - c] + 1 がより少なければ best にしましょう
    table.push(best);
  }
  return table[amount];
}

console.log(minCoins(6, [1, 3, 4]));
