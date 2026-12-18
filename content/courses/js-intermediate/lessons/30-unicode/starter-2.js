function truncate(text, max) {
  // 文字数が max より多ければ、先頭 max 文字に '…' を付けて返しましょう
  return text;
}

function codePoints(text) {
  const result = [];
  // 1 文字ずつ codePointAt(0) で番号にして、result に入れましょう
  return result;
}

console.log(truncate('今日は😀いい天気', 4));
console.log(codePoints('A😀'));
