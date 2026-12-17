function hanoi(n, from, to, via) {
  const moves = [];

  function solve(k, a, b, c) {
    if (k === 0) {
      return;
    }
    solve(k - 1, a, c, b);
    moves.push(a + "→" + b);
    solve(k - 1, c, b, a);
  }

  solve(n, from, to, via);
  return moves;
}

console.log(hanoi(2, "A", "C", "B"));
