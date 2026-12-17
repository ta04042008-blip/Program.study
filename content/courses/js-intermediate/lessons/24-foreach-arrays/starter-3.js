function countInGrid(grid, value) {
  // flat で平らにしてから数えましょう
  return 0;
}

const seats = [
  ["空き", "予約"],
  ["予約", "予約", "空き"]
];
console.log(countInGrid(seats, "予約"));
