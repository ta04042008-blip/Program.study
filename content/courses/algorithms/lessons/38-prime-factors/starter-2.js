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

function countDivisors(n) {
  const factors = factorize(n);
  let result = 1;
  // 同じ素因数がいくつ続くかを数えて、(個数 + 1) をかけていきましょう
  return result;
}

console.log(countDivisors(12));
