function neighbors(grid, row, col) {
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const result = [];
  for (const m of moves) {
    const nr = row + m[0];
    const nc = col + m[1];
    if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[nr].length && grid[nr][nc] !== "#") {
      result.push([nr, nc]);
    }
  }
  return result;
}

console.log(neighbors(["S.#", "..#", "#.G"], 1, 1));
