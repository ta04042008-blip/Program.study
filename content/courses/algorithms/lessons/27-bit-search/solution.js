function allSubsets(items) {
  const result = [];
  for (let mask = 0; mask < (1 << items.length); mask++) {
    const chosen = [];
    for (let i = 0; i < items.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        chosen.push(items[i]);
      }
    }
    result.push(chosen);
  }
  return result;
}

console.log(allSubsets(["A", "B", "C"]));
