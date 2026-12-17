function maxWindowSum(nums, k) {
  const sums = [0];
  for (let i = 0; i < nums.length; i++) {
    sums.push(sums[i] + nums[i]);
  }
  let best = sums[k] - sums[0];
  for (let start = 1; start + k <= nums.length; start++) {
    const total = sums[start + k] - sums[start];
    if (total > best) {
      best = total;
    }
  }
  return best;
}

console.log(maxWindowSum([1, 4, 2, 10, 2, 3], 3));
