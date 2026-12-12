function evens(nums) {
  const result = [];
  for (const n of nums) {
    if (n % 2 === 0) {
      result.push(n);
    }
  }
  return result;
}

console.log(evens([1, 2, 3, 4, 5, 6]));
