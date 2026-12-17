function canShip(weights, capacity, days) {
  let used = 1;
  let load = 0;
  for (const w of weights) {
    if (load + w > capacity) {
      used++;
      load = 0;
    }
    load += w;
  }
  return used <= days;
}

function minCapacity(weights, days) {
  let low = 0;
  let high = 0;
  for (const w of weights) {
    if (w > low) {
      low = w;
    }
    high += w;
  }
  // low 以上 high 以下で、canShip が true になる最小の容量を探しましょう
  return high;
}

console.log(minCapacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5));
