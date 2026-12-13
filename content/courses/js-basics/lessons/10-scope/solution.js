function countPassed(scores) {
  let count = 0;
  for (const score of scores) {
    if (score >= 60) {
      count++;
    }
  }
  return count;
}

console.log(countPassed([80, 50, 60]));
