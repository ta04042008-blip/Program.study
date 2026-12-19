function decode(code) {
  let result = "";
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    i++;
    let digits = "";
    while (i < code.length && code[i] >= "0" && code[i] <= "9") {
      digits += code[i];
      i++;
    }
    const count = Number(digits);
    for (let k = 0; k < count; k++) {
      result += ch;
    }
  }
  return result;
}

console.log(decode("a3b1c2"));
