function mostFrequent(words) {
  const counts = {};
  for (const w of words) {
    if (counts[w] === undefined) {
      counts[w] = 0;
    }
    counts[w]++;
  }
  let best = null;
  for (const w of words) {
    if (best === null || counts[w] > counts[best]) {
      best = w;
    }
  }
  return best;
}

console.log(mostFrequent(["ねこ", "いぬ", "ねこ", "とり"]));
