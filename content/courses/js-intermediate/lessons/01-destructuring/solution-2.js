function splitName(fullName) {
  const [last, first] = fullName.split(" ");
  return { last, first };
}

console.log(splitName("山田 太郎"));
