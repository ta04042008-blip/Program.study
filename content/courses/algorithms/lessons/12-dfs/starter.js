function fillIsland(grid, seen, row, col) {
  if (row < 0 || row >= grid.length || col < 0 || col >= grid[row].length) {
    return 0;
  }
  // 海（"." ）か、すでに印があれば 0 を返しましょう
  // 印を付けて、上下左右で fillIsland を呼び、1 + 合計 を返します
  return 0;
}
