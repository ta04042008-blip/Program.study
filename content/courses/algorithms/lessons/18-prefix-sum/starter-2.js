function prefixSums(nums) {
  const sums = [0];
  for (let i = 0; i < nums.length; i++) {
    sums.push(sums[i] + nums[i]);
  }
  return sums;
}

function answerQueries(nums, queries) {
  const answers = [];
  // 累積和を 1 回だけ作り、引き算で答えましょう
  return answers;
}

console.log(answerQueries([3, 1, 4, 1, 5, 9], [[0, 2], [2, 5], [4, 4]]));
