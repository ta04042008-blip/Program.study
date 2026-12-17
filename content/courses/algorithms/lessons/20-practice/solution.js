function firstRepeated(words) {
  const seen = {};
  for (const w of words) {
    if (seen[w] === true) {
      return w;
    }
    seen[w] = true;
  }
  return null;
}

console.log(firstRepeated(["red", "blue", "green", "blue", "red"]));
