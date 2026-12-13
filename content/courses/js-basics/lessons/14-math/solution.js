function roundedAverage(scores) {
  if (scores.length === 0) {
    return 0;
  }
  let total = 0;
  for (const score of scores) {
    total += score;
  }
  return Math.round(total / scores.length);
}

console.log(roundedAverage([70, 80, 85]));
