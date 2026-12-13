function countPassed(scores) {
  for (const score of scores) {
    let count = 0;
    if (score >= 60) {
      count++;
    }
  }
  return count;
}

console.log(countPassed([80, 50, 60]));
