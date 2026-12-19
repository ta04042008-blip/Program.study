function maxSatisfaction(items, budget) {
  const best = [];
  for (let c = 0; c <= budget; c++) {
    best.push(0);
  }
  for (const item of items) {
    const price = item[0];
    const value = item[1];
    for (let c = budget; c >= price; c--) {
      if (best[c - price] + value > best[c]) {
        best[c] = best[c - price] + value;
      }
    }
  }
  return best[budget];
}

console.log(maxSatisfaction([[300, 5], [500, 8], [200, 4], [400, 6]], 900));
