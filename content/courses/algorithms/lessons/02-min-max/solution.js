function findMax(nums) {
  if (nums.length === 0) {
    throw new Error("空の配列です");
  }
  let max = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] > max) {
      max = nums[i];
    }
  }
  return max;
}

console.log(findMax([3, 9, 4]));
console.log(findMax([-8, -2, -5]));
