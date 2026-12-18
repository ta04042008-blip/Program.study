function maxValue(items, capacity) {
  const best = [];
  for (let c = 0; c <= capacity; c++) {
    best.push(0);
  }
  for (const item of items) {
    const weight = item[0];
    const value = item[1];
    // c を capacity から weight まで小さくしながら、best[c] を更新しましょう
  }
  return best[capacity];
}

console.log(maxValue([[2, 3], [1, 2], [3, 4], [2, 2]], 5));
