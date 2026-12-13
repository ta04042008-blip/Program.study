function summarize(scores) {
  let fail = scores.find((s) => s < 60);
  if (fail === undefined) {
    fail = null;
  }
  return {
    allPassed: scores.every((s) => s >= 60),
    anyPerfect: scores.some((s) => s === 100),
    firstFail: fail
  };
}

console.log(summarize([72, 100, 58, 40]));
