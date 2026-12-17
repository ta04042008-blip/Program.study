class Grid {
  constructor(rows) {
    this.rows = rows;
  }
  *[Symbol.iterator]() {
    // 行ごと・マスごとに yield しましょう
  }
  count(value) {
    let n = 0;
    // for...of で this を回して数えましょう
    return n;
  }
}

const g = new Grid([[1, 2], [3, 1]]);
console.log([...g]);
console.log(g.count(1));
