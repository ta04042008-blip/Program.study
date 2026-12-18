function bestValue(items, limit) {
  let best = 0;
  for (let mask = 0; mask < (1 << items.length); mask++) {
    let weight = 0;
    let value = 0;
    for (let i = 0; i < items.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        weight += items[i].weight;
        value += items[i].value;
      }
    }
    if (weight <= limit && value > best) {
      best = value;
    }
  }
  return best;
}

const items = [
  { weight: 3, value: 30 },
  { weight: 4, value: 50 },
  { weight: 2, value: 15 }
];
console.log(bestValue(items, 6));
