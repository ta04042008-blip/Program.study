function factorize(n) {
  const factors = [];
  let d = 2;
  while (d * d <= n) {
    while (n % d === 0) {
      factors.push(d);
      n = n / d;
    }
    d++;
  }
  if (n > 1) {
    factors.push(n);
  }
  return factors;
}

console.log(factorize(60));
