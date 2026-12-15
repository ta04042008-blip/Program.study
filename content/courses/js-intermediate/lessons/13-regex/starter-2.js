function normalizeSpaces(text) {
  // trim と replace（g フラグ）を使いましょう
  return text;
}

function extractNumbers(text) {
  // match（g フラグ）で取り出し、数値に変換しましょう
  return [];
}

console.log(normalizeSpaces("  こんにちは   世界  "));
console.log(extractNumbers("りんご 3 個、みかん 12 個"));
