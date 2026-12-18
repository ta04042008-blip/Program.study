function truncate(text, max) {
  const chars = [...text];
  if (chars.length <= max) {
    return text;
  }
  return chars.slice(0, max).join('') + '…';
}

function codePoints(text) {
  const result = [];
  for (const ch of text) {
    result.push(ch.codePointAt(0));
  }
  return result;
}

console.log(truncate('今日は😀いい天気', 4));
console.log(codePoints('A😀'));
