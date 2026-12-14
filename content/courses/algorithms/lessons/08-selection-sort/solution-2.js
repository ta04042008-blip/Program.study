function countSelection(nums) {
  const arr = [];
  for (const n of nums) {
    arr.push(n);
  }
  let comparisons = 0;
  let swaps = 0;
  for (let i = 0; i < arr.length - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < arr.length; j++) {
      comparisons++;
      if (arr[j] < arr[minIndex]) {
        minIndex = j;
      }
    }
    if (minIndex !== i) {
      const temp = arr[i];
      arr[i] = arr[minIndex];
      arr[minIndex] = temp;
      swaps++;
    }
  }
  return { comparisons: comparisons, swaps: swaps };
}

console.log(countSelection([5, 4, 3, 2, 1]));
