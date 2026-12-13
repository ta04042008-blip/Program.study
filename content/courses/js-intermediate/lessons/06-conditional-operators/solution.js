function badge(count) {
  if (count === 0) {
    return "";
  }
  return count > 99 ? "99+" : String(count);
}

console.log(badge(0));
console.log(badge(5));
console.log(badge(120));
