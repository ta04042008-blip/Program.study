function deepCopy(value) {
  if (Array.isArray(value)) {
    return value.map((item) => deepCopy(item));
  }
  if (typeof value === "object" && value !== null) {
    const result = {};
    for (const key of Object.keys(value)) {
      result[key] = deepCopy(value[key]);
    }
    return result;
  }
  return value;
}

const data = { user: { name: "Aoi" }, scores: [1, [2, 3]] };
const copy = deepCopy(data);
copy.user.name = "Ren";
console.log(data.user.name);
