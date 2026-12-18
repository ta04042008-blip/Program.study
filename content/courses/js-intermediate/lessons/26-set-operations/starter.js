function intersection(a, b) {
  const setB = new Set(b);
  // a の要素のうち setB にあるものを、重なりなく集めましょう
  return [];
}

function union(a, b) {
  // Set に a と b の要素を全部入れて、配列にして返しましょう
  return [];
}

console.log(intersection(["Aoi", "Ren", "Mio"], ["Ren", "Kai", "Mio"]));
console.log(union(["Aoi", "Ren"], ["Ren", "Kai"]));
