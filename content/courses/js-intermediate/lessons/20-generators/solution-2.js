function* naturals() {
  let n = 1;
  while (true) {
    yield n;
    n++;
  }
}

function take(iterable, n) {
  const result = [];
  if (n <= 0) {
    return result;
  }
  for (const value of iterable) {
    result.push(value);
    if (result.length === n) {
      break;
    }
  }
  return result;
}

console.log(take(naturals(), 5));
