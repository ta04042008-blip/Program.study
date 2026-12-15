function countWaysTable(n, steps) {
  const table = [1];
  for (let i = 1; i <= n; i++) {
    let total = 0;
    // steps のそれぞれの s について、table[i - s] を total に足しましょう（i - s が 0 以上のときだけ）
    table.push(total);
  }
  return table[n];
}

console.log(countWaysTable(5, [1, 3, 5]));
