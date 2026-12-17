function shortestAtLeast(nums, target) {
  let best = 0;
  let left = 0;
  let total = 0;
  for (let right = 0; right < nums.length; right++) {
    total += nums[right];
    while (total >= target) {
      const length = right - left + 1;
      if (best === 0 || length < best) {
        best = length;
      }
      total -= nums[left];
      left++;
    }
  }
  return best;
}

console.log(shortestAtLeast([2, 3, 1, 2, 4, 3], 7));
