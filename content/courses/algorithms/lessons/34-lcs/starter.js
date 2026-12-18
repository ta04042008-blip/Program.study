function lcsLength(a, b) {
  const table = [];
  for (let i = 0; i <= a.length; i++) {
    const row = [];
    for (let j = 0; j <= b.length; j++) {
      row.push(0);
    }
    table.push(row);
  }
  // 1 行目・1 列目は 0 のまま。残りのマスを左上から順にうめましょう
  return table[a.length][b.length];
}

console.log(lcsLength("ABCBDAB", "BDCABA"));
