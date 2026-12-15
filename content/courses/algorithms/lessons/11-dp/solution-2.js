function countWaysTable(n, steps) {
  const table = [1];
  for (let i = 1; i <= n; i++) {
    let total = 0;
    for (const s of steps) {
      if (i - s >= 0) {
        total += table[i - s];
      }
    }
    table.push(total);
  }
  return table[n];
}

console.log(countWaysTable(5, [1, 3, 5]));
