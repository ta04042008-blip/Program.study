function countComparisons(nums) {
  const result = [];
  for (const n of nums) {
    result.push(n);
  }
  let comparisons = 0;
  for (let i = 1; i < result.length; i++) {
    const current = result[i];
    let j = i - 1;
    while (j >= 0) {
      comparisons++;
      if (result[j] > current) {
        result[j + 1] = result[j];
        j--;
      } else {
        break;
      }
    }
    result[j + 1] = current;
  }
  return comparisons;
}

console.log(countComparisons([1, 2, 3, 4, 5]));
console.log(countComparisons([5, 4, 3, 2, 1]));
