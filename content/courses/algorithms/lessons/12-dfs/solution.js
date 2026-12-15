function fillIsland(grid, seen, row, col) {
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
    return 0;
  }
  if (grid[row][col] !== "#" || seen[row][col]) {
    return 0;
  }
  seen[row][col] = true;
  return 1 +
    fillIsland(grid, seen, row - 1, col) +
    fillIsland(grid, seen, row + 1, col) +
    fillIsland(grid, seen, row, col - 1) +
    fillIsland(grid, seen, row, col + 1);
}
