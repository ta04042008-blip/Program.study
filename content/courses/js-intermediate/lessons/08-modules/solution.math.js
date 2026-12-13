export function sum(numbers) {
  let total = 0;
  for (const n of numbers) {
    total += n;
  }
  return total;
}

export function average(numbers) {
  return sum(numbers) / numbers.length;
}
