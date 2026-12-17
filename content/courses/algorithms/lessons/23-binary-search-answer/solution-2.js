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
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (canShip(weights, mid, days)) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}

console.log(minCapacity([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5));
