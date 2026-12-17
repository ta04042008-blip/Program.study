function hanoi(n, from, to, via) {
  const moves = [];

  function solve(k, a, b, c) {
    // k 枚を a から b へ（c を仮置きに）移す手順を moves に加えましょう
  }

  solve(n, from, to, via);
  return moves;
}

console.log(hanoi(2, "A", "C", "B"));
