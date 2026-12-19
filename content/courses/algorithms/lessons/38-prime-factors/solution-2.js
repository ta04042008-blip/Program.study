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
  let i = 0;
  while (i < factors.length) {
    let count = 1;
    while (i + count < factors.length && factors[i + count] === factors[i]) {
      count++;
    }
    result = result * (count + 1);
    i += count;
  }
  return result;
}

console.log(countDivisors(12));
