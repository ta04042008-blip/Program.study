function bubbleSort(nums) {
  const result = [];
  for (const n of nums) {
    result.push(n);
  }
  for (let i = 0; i < result.length - 1; i++) {
    for (let j = 0; j < result.length - 1 - i; j++) {
      if (result[j] > result[j + 1]) {
        const tmp = result[j];
        result[j] = result[j + 1];
        result[j + 1] = tmp;
      }
    }
  }
  return result;
}

console.log(bubbleSort([5, 2, 9, 1, 7]));
