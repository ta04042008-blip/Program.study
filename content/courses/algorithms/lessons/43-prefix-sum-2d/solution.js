function buildSum(grid) {
  const rows = grid.length;
  let cols = 0;
  if (rows > 0) {
    cols = grid[0].length;
  }
  const sum = [];
  for (let r = 0; r <= rows; r++) {
    const row = [];
    for (let c = 0; c <= cols; c++) {
      row.push(0);
    }
    sum.push(row);
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      sum[r + 1][c + 1] = grid[r][c] + sum[r][c + 1] + sum[r + 1][c] - sum[r][c];
    }
  }
  return sum;
}

console.log(buildSum([[1, 2, 3], [4, 5, 6], [7, 8, 9]]));
