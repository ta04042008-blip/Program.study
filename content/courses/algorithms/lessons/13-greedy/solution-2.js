function minCoins(amount, coins) {
  const table = [0];
  for (let i = 1; i <= amount; i++) {
    let best = -1;
    for (const c of coins) {
      if (i - c >= 0 && table[i - c] !== -1) {
        const candidate = table[i - c] + 1;
        if (best === -1 || candidate < best) {
          best = candidate;
        }
      }
    }
    table.push(best);
  }
  return table[amount];
}

console.log(minCoins(6, [1, 3, 4]));
