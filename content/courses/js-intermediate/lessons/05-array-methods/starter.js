function summarize(scores) {
  // every・some・find を使って 3 つの値を求めましょう
  return { allPassed: false, anyPerfect: false, firstFail: null };
}

console.log(summarize([72, 100, 58, 40]));
