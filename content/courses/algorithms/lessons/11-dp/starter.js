function countWays(n, memo = {}) {
  if (n <= 1) {
    return 1;
  }
  // memo[n] があればそれを返しましょう
  // なければ countWays(n - 1, memo) + countWays(n - 2, memo) を memo[n] に入れてから返します
  return 0;
}

console.log(countWays(10));
