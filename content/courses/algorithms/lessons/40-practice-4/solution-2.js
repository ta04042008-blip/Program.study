function largestPrimeFactor(n) {
  let largest = 1;
  let d = 2;
  while (d * d <= n) {
    while (n % d === 0) {
      largest = d;
      n = n / d;
    }
    d++;
  }
  if (n > 1) {
    largest = n;
  }
  return largest;
}

console.log(largestPrimeFactor(60));
