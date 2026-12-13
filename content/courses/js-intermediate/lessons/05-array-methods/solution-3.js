function topItems(counts, n) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([name]) => name);
}

console.log(topItems({ pen: 3, note: 8, file: 5 }, 2));
