function primesUpTo(n) {
  const marks = [];
  for (let i = 0; i <= n; i++) {
    marks.push(i >= 2);
  }
  for (let p = 2; p * p <= n; p++) {
    if (marks[p]) {
      for (let m = p * p; m <= n; m += p) {
        marks[m] = false;
      }
    }
  }
  const primes = [];
  for (let i = 0; i <= n; i++) {
    if (marks[i]) {
      primes.push(i);
    }
  }
  return primes;
}

console.log(primesUpTo(30));
