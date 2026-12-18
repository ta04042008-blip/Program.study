function intersection(a, b) {
  const setB = new Set(b);
  return [...new Set(a.filter((x) => setB.has(x)))];
}

function union(a, b) {
  return [...new Set([...a, ...b])];
}

console.log(intersection(["Aoi", "Ren", "Mio"], ["Ren", "Kai", "Mio"]));
console.log(union(["Aoi", "Ren"], ["Ren", "Kai"]));
