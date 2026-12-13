function parseAge(text) {
  const age = Number(text);
  if (!Number.isInteger(age) || age < 0 || age > 150) {
    throw new Error("年齢が正しくありません");
  }
  return age;
}

function ageOrDefault(text, defaultAge) {
  // try...catch を使って書きましょう
}

console.log(ageOrDefault("20", 0));
console.log(ageOrDefault("abc", 0));
