function isPostalCode(text) {
  return /^\d{3}-\d{4}$/.test(text);
}

function isUserId(text) {
  return /^[a-z][a-z0-9_]{2,11}$/.test(text);
}

console.log(isPostalCode("123-4567"));
console.log(isUserId("taro_01"));
