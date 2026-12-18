function maxValueRepeat(items, capacity) {
  const best = [];
  for (let c = 0; c <= capacity; c++) {
    best.push(0);
  }
  for (const item of items) {
    const weight = item[0];
    const value = item[1];
    // 同じ品物を何個でも入れてよいときは、c を小さい方から回します
  }
  return best[capacity];
}

console.log(maxValueRepeat([[3, 5], [4, 7]], 10));
