function minMax(nums) {
  if (nums.length === 0) {
    return null;
  }
  let min = nums[0];
  let max = nums[0];
  for (const n of nums) {
    if (n < min) {
      min = n;
    }
    if (n > max) {
      max = n;
    }
  }
  return { min: min, max: max };
}

console.log(minMax([3, 9, 4, -1]));
