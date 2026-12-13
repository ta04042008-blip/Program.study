function countSteps(sorted, target) {
  let low = 0;
  let high = sorted.length - 1;
  let steps = 0;
  while (low <= high) {
    steps++;
    const mid = Math.floor((low + high) / 2);
    if (sorted[mid] === target) {
      return steps;
    }
    if (sorted[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return steps;
}

const nums = [];
for (let i = 1; i <= 100; i++) {
  nums.push(i);
}
console.log(countSteps(nums, 50));
console.log(countSteps(nums, 100));
