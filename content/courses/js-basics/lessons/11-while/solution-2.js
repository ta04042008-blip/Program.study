function findFirstNegative(nums) {
  let found = -1;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] < 0) {
      found = i;
      break;
    }
  }
  return found;
}

console.log(findFirstNegative([3, -1, 4, -5]));
