function bestSquare(grid, k) {
  const rows = grid.length;
  const cols = grid[0].length;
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
  let best = null;
  for (let r = 0; r + k <= rows; r++) {
    for (let c = 0; c + k <= cols; c++) {
      const total = sum[r + k][c + k] - sum[r][c + k] - sum[r + k][c] + sum[r][c];
      if (best === null || total > best) {
        best = total;
      }
    }
  }
  return best;
}

console.log(bestSquare([[5, 1, 0, 2], [1, 9, 3, 1], [0, 2, 8, 7]], 2));
