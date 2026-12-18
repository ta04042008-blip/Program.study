function maxValueRepeat(items, capacity) {
  const best = [];
  for (let c = 0; c <= capacity; c++) {
    best.push(0);
  }
  for (const item of items) {
    const weight = item[0];
    const value = item[1];
    for (let c = weight; c <= capacity; c++) {
      const withItem = best[c - weight] + value;
      if (withItem > best[c]) {
        best[c] = withItem;
      }
    }
  }
  return best[capacity];
}

console.log(maxValueRepeat([[3, 5], [4, 7]], 10));
