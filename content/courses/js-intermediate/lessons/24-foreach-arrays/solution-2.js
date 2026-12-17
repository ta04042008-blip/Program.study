function makeGrid(rows, cols, value) {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => value));
}

const grid = makeGrid(2, 3, 0);
grid[0][0] = 5;
console.log(grid);
