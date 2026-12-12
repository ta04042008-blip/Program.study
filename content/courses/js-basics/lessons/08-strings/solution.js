function countWords(text) {
  const trimmed = text.trim();
  if (trimmed === "") {
    return 0;
  }
  return trimmed.split(" ").length;
}

console.log(countWords("I like JavaScript"));
console.log(countWords("  good morning  "));
