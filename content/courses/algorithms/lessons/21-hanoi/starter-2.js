function checkMoves(n, moves) {
  const pegs = { A: [], B: [], C: [] };
  for (let size = n; size >= 1; size--) {
    pegs.A.push(size);
  }
  for (const move of moves) {
    const from = move[0];
    const to = move[2];
    // from の棒から取り出し、決まりを守っているか調べて to に積みましょう
  }
  return false;
}

console.log(checkMoves(2, ["A→B", "A→C", "B→C"]));
