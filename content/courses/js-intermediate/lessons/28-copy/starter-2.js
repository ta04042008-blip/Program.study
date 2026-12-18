function deepCopy(value) {
  if (Array.isArray(value)) {
    // 要素を 1 つずつ deepCopy しましょう
    return value;
  }
  if (typeof value === "object" && value !== null) {
    // プロパティを 1 つずつ deepCopy しましょう
    return value;
  }
  return value;
}

const data = { user: { name: "Aoi" }, scores: [1, [2, 3]] };
const copy = deepCopy(data);
copy.user.name = "Ren";
console.log(data.user.name);
