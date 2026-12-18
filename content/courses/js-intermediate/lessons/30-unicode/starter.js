function charCount(text) {
  // length ではなく、1 文字ずつに分けた数を返しましょう
  return text.length;
}

function reverseText(text) {
  return text.split('').reverse().join('');
}

console.log(charCount('ねこ😀'));
console.log(reverseText('ねこ😀'));
