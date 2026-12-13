function parseAge(text) {
  const age = Number(text);
  if (!Number.isInteger(age) || age < 0 || age > 150) {
    throw new Error("年齢が正しくありません");
  }
  return age;
}

console.log(parseAge("20"));
