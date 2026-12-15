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

function countIslands(grid) {
  const seen = [];
  for (let r = 0; r < grid.length; r++) {
    const row = [];
    for (let c = 0; c < grid[r].length; c++) {
      row.push(false);
    }
    seen.push(row);
  }
  let count = 0;
  // すべてのマスを見て、印のない陸を見つけたら count を増やし、fillIsland で印を付けましょう
  return count;
}

console.log(countIslands(["##..#", "#...#", "..#..", "....."]));
