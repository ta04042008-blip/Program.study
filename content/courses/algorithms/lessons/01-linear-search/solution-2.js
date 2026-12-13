function countComparisons(items, target) {
  let count = 0;
  for (const item of items) {
    count++;
    if (item === target) {
      return count;
    }
  }
  return count;
}

console.log(countComparisons([5, 9, 2, 7], 2));
console.log(countComparisons([5, 9, 2, 7], 100));
