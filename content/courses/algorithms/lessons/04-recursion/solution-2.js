function sum(nums, i = 0) {
  if (i === nums.length) {
    return 0;
  }
  return nums[i] + sum(nums, i + 1);
}

console.log(sum([1, 2, 3]));
console.log(sum([]));
