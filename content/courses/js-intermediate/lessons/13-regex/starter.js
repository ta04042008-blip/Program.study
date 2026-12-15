function isPostalCode(text) {
  // /^...$/.test(text) の形で書きましょう
  return false;
}

function isUserId(text) {
  return false;
}

console.log(isPostalCode("123-4567"));
console.log(isUserId("taro_01"));
