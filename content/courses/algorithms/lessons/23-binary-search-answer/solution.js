function lowerBound(sorted, x) {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] >= x) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}

console.log(lowerBound([2, 4, 4, 7, 9], 4));
console.log(lowerBound([2, 4, 4, 7, 9], 5));
