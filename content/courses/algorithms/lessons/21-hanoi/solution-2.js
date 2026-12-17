function checkMoves(n, moves) {
  const pegs = { A: [], B: [], C: [] };
  for (let size = n; size >= 1; size--) {
    pegs.A.push(size);
  }
  for (const move of moves) {
    const from = move[0];
    const to = move[2];
    if (pegs[from].length === 0) {
      return false;
    }
    const disk = pegs[from].pop();
    const target = pegs[to];
    if (target.length > 0 && target[target.length - 1] < disk) {
      return false;
    }
    target.push(disk);
  }
  return pegs.C.length === n;
}

console.log(checkMoves(2, ["A→B", "A→C", "B→C"]));
