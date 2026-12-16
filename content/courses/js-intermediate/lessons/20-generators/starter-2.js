function* naturals() {
  // 1 から始まる整数を、終わりなく yield しましょう
}

function take(iterable, n) {
  const result = [];
  if (n <= 0) {
    return result;
  }
  // for...of で取り出し、n 個集まったら止めましょう
  return result;
}

console.log(take(naturals(), 5));
