function isBalanced(text) {
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };
  // 1 文字ずつ調べましょう
  return false;
}

console.log(isBalanced("(a[b]{c})")); // true
console.log(isBalanced("([)]")); // false
