function isPalindrome(text) {
  const s = text.toLowerCase();
  let left = 0;
  let right = s.length - 1;
  while (left < right) {
    if (s[left] === " ") {
      left++;
    } else if (s[right] === " ") {
      right--;
    } else {
      if (s[left] !== s[right]) {
        return false;
      }
      left++;
      right--;
    }
  }
  return true;
}

console.log(isPalindrome("Step on no pets"));
