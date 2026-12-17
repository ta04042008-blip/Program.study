function numberedList(items) {
  const lines = [];
  items.forEach((item, i) => {
    lines.push((i + 1) + ". " + item);
  });
  return lines;
}

console.log(numberedList(["apple", "banana", "cherry"]));
