function common(a, b) {
  const inB = new Set(b);
  const added = new Set();
  const result = [];
  for (const value of a) {
    if (inB.has(value) && !added.has(value)) {
      result.push(value);
      added.add(value);
    }
  }
  return result;
}

console.log(common([1, 2, 2, 3], [2, 3, 4]));
