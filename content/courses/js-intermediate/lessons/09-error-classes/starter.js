class ValidationError extends Error {
  constructor(message, field) {
    // super で Error にメッセージを渡し、name と field を設定しましょう
  }
}

function parseAge(text) {
  const age = Number(text);
  // 空・整数でない・範囲外なら ValidationError を投げましょう
  return age;
}

try {
  parseAge("abc");
} catch (e) {
  console.log(e.name + "：" + e.message);
}
