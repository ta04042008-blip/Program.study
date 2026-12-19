function percent(part, total) {
  // total が 0 なら "-"、そうでなければ小数 1 けたまでのパーセントで返しましょう
  return part / total;
}

console.log(percent(1, 8));
console.log(percent(1, 0));
