function maxWindowSum(nums, k) {
  if (nums.length < k) {
    return null;
  }
  // 最初の k 個の合計を求めてから、区間を 1 つずつずらしましょう
  return 0;
}

console.log(maxWindowSum([4, 2, 7, 1, 8, 3], 3));
