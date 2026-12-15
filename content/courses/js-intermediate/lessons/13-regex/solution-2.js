function normalizeSpaces(text) {
  return text.trim().replace(/\s+/g, " ");
}

function extractNumbers(text) {
  const found = text.match(/\d+/g) ?? [];
  return found.map((s) => Number(s));
}

console.log(normalizeSpaces("  こんにちは   世界  "));
console.log(extractNumbers("りんご 3 個、みかん 12 個"));
