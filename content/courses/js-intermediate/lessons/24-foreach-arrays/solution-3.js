function countInGrid(grid, value) {
  return grid.flat().filter((v) => v === value).length;
}

const seats = [
  ["空き", "予約"],
  ["予約", "予約", "空き"]
];
console.log(countInGrid(seats, "予約"));
