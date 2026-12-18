function charCount(text) {
  return [...text].length;
}

function reverseText(text) {
  return [...text].reverse().join('');
}

console.log(charCount('ねこ😀'));
console.log(reverseText('ねこ😀'));
