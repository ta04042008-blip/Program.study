function contains(sorted, target) {
  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] === target) {
      return true;
    }
    if (sorted[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return false;
}

function countFound(sorted, queries) {
  let count = 0;
  for (const q of queries) {
    if (contains(sorted, q)) {
      count++;
    }
  }
  return count;
}

console.log(countFound([2, 5, 8, 12, 16], [5, 6, 16]));
