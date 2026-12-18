function allSubsets(items) {
  const result = [];
  for (let mask = 0; mask < (1 << items.length); mask++) {
    const chosen = [];
    // i 番目のビットが 1 なら items[i] を chosen に入れましょう
  }
  return result;
}

console.log(allSubsets(["A", "B", "C"]));
