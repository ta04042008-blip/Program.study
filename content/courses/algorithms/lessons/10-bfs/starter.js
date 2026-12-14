function neighbors(grid, row, col) {
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const result = [];
  for (const m of moves) {
    const nr = row + m[0];
    const nc = col + m[1];
    // 迷路の中で、壁でなければ result に [nr, nc] を入れましょう
  }
  return result;
}

console.log(neighbors(["S.#", "..#", "#.G"], 1, 1));
