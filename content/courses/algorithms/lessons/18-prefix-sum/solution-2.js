function prefixSums(nums) {
  const sums = [0];
  for (let i = 0; i < nums.length; i++) {
    sums.push(sums[i] + nums[i]);
  }
  return sums;
}

function answerQueries(nums, queries) {
  const answers = [];
  const sums = prefixSums(nums);
  for (const q of queries) {
    answers.push(sums[q[1] + 1] - sums[q[0]]);
  }
  return answers;
}

console.log(answerQueries([3, 1, 4, 1, 5, 9], [[0, 2], [2, 5], [4, 4]]));
