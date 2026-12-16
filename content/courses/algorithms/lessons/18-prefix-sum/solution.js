function prefixSums(nums) {
  const sums = [0];
  for (let i = 0; i < nums.length; i++) {
    sums.push(sums[i] + nums[i]);
  }
  return sums;
}

console.log(prefixSums([3, 1, 4, 1, 5]));
