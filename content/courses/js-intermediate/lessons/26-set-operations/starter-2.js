function diffTags(before, after) {
  const beforeSet = new Set(before);
  const afterSet = new Set(after);
  // after にあって before にないもの、before にあって after にないものを求めましょう
  return { added: [], removed: [] };
}

console.log(diffTags(["js", "css", "html"], ["js", "react", "css"]));
