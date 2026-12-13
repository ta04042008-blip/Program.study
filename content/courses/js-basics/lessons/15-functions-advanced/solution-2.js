function myFilter(items, test) {
  const result = [];
  for (const item of items) {
    if (test(item)) {
      result.push(item);
    }
  }
  return result;
}

console.log(myFilter([1, 2, 3, 4], (n) => n % 2 === 0));
