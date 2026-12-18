function diffTags(before, after) {
  const beforeSet = new Set(before);
  const afterSet = new Set(after);
  const added = [...afterSet].filter((tag) => !beforeSet.has(tag));
  const removed = [...beforeSet].filter((tag) => !afterSet.has(tag));
  return { added, removed };
}

console.log(diffTags(["js", "css", "html"], ["js", "react", "css"]));
