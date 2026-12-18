function editDistance(a, b) {
  const table = [];
  for (let i = 0; i <= a.length; i++) {
    const row = [];
    for (let j = 0; j <= b.length; j++) {
      row.push(0);
    }
    table.push(row);
  }
  for (let i = 0; i <= a.length; i++) {
    table[i][0] = i;
  }
  for (let j = 0; j <= b.length; j++) {
    table[0][j] = j;
  }
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      let cost = 1;
      if (a[i - 1] === b[j - 1]) {
        cost = 0;
      }
      table[i][j] = Math.min(
        table[i - 1][j] + 1,
        table[i][j - 1] + 1,
        table[i - 1][j - 1] + cost
      );
    }
  }
  return table[a.length][b.length];
}

function closestWord(word, words) {
  let best = null;
  let bestDistance = Infinity;
  for (const candidate of words) {
    const d = editDistance(word, candidate);
    if (d < bestDistance) {
      best = candidate;
      bestDistance = d;
    }
  }
  return best;
}

console.log(closestWord("aple", ["apple", "maple", "banana"]));
