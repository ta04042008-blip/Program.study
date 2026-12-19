function encode(text) {
  let result = "";
  let i = 0;
  while (i < text.length) {
    let count = 1;
    while (i + count < text.length && text[i + count] === text[i]) {
      count++;
    }
    result += text[i] + count;
    i += count;
  }
  return result;
}

console.log(encode("aaabcc"));
