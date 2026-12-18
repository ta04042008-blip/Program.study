function bestValue(items, limit) {
  let best = 0;
  for (let mask = 0; mask < (1 << items.length); mask++) {
    let weight = 0;
    let value = 0;
    // 選んだ品物の重さと値段を足し、weight が limit 以下なら best を更新しましょう
  }
  return best;
}

const items = [
  { weight: 3, value: 30 },
  { weight: 4, value: 50 },
  { weight: 2, value: 15 }
];
console.log(bestValue(items, 6));
