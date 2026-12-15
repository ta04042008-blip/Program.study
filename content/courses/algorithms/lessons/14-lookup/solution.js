function findPair(nums, target) {
  const where = {};
  for (let j = 0; j < nums.length; j++) {
    const need = target - nums[j];
    if (where[need] !== undefined) {
      return [where[need], j];
    }
    where[nums[j]] = j;
  }
  return null;
}

console.log(findPair([2, 7, 11, 15], 9));
