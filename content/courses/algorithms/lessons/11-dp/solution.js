function countWays(n, memo = {}) {
  if (n <= 1) {
    return 1;
  }
  if (memo[n] !== undefined) {
    return memo[n];
  }
  memo[n] = countWays(n - 1, memo) + countWays(n - 2, memo);
  return memo[n];
}

console.log(countWays(10));
