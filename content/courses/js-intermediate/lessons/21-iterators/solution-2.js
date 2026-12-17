class Grid {
  constructor(rows) {
    this.rows = rows;
  }
  *[Symbol.iterator]() {
    for (const row of this.rows) {
      for (const cell of row) {
        yield cell;
      }
    }
  }
  count(value) {
    let n = 0;
    for (const cell of this) {
      if (cell === value) {
        n++;
      }
    }
    return n;
  }
}

const g = new Grid([[1, 2], [3, 1]]);
console.log([...g]);
console.log(g.count(1));
