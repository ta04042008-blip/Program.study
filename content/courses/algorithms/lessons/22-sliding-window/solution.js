function maxWindowSum(nums, k) {
  if (nums.length < k) {
    return null;
  }
  let sum = 0;
  for (let i = 0; i < k; i++) {
    sum += nums[i];
  }
  let best = sum;
  for (let i = k; i < nums.length; i++) {
    sum = sum + nums[i] - nums[i - k];
    if (sum > best) {
      best = sum;
    }
  }
  return best;
}

console.log(maxWindowSum([4, 2, 7, 1, 8, 3], 3));
