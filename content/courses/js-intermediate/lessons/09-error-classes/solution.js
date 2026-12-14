class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function parseAge(text) {
  if (text.trim() === "") {
    throw new ValidationError("年齢を入力してください", "age");
  }
  const age = Number(text);
  if (!Number.isInteger(age)) {
    throw new ValidationError("年齢は整数で入力してください", "age");
  }
  if (age < 0 || age > 150) {
    throw new ValidationError("年齢は 0 〜 150 で入力してください", "age");
  }
  return age;
}

try {
  parseAge("abc");
} catch (e) {
  console.log(e.name + "：" + e.message);
}
