function gcd(a, b) {
  while (b !== 0) {
    const r = a % b;
    a = b;
    b = r;
  }
  return a;
}

function lcm(a, b) {
  return a / gcd(a, b) * b;
}

function simplify(num, den) {
  const g = gcd(num, den);
  return [num / g, den / g];
}

console.log(lcm(4, 6));
console.log(simplify(12, 18));
