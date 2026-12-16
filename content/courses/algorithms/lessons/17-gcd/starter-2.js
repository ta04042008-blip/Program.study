function gcd(a, b) {
  while (b !== 0) {
    const r = a % b;
    a = b;
    b = r;
  }
  return a;
}

function lcm(a, b) {
  return 0;
}

function simplify(num, den) {
  return [num, den];
}

console.log(lcm(4, 6));
console.log(simplify(12, 18));
