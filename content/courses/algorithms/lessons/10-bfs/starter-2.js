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

function findChar(grid, ch) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === ch) {
        return [r, c];
      }
    }
  }
  return null;
}

function shortestSteps(grid) {
  const start = findChar(grid, "S");
  const goal = findChar(grid, "G");
  const dist = [];
  for (let r = 0; r < grid.length; r++) {
    const row = [];
    for (let c = 0; c < grid[r].length; c++) {
      row.push(-1);
    }
    dist.push(row);
  }
  dist[start[0]][start[1]] = 0;
  const queue = [start];
  // キューが空になるまで、先頭のマスを取り出して、まだ歩数のない隣のマスに「歩数 + 1」を記録してキューに入れましょう
  return dist[goal[0]][goal[1]];
}

console.log(shortestSteps(["S.#", "..#", "#.G"]));
