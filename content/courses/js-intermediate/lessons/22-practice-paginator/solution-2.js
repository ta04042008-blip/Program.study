class Paginator {
  constructor(items, pageSize) {
    if (!Number.isInteger(pageSize) || pageSize < 1) {
      throw new Error("1 ページの件数は 1 以上の整数にしてください");
    }
    this.items = items;
    this.pageSize = pageSize;
  }
  get pageCount() {
    return Math.ceil(this.items.length / this.pageSize);
  }
  page(n) {
    if (n < 1 || n > this.pageCount) {
      return [];
    }
    return this.items.slice((n - 1) * this.pageSize, n * this.pageSize);
  }
  *[Symbol.iterator]() {
    for (let n = 1; n <= this.pageCount; n++) {
      yield this.page(n);
    }
  }
  pageOf(item) {
    let n = 0;
    for (const items of this) {
      n++;
      if (items.includes(item)) {
        return n;
      }
    }
    return 0;
  }
}

const p = new Paginator(["a", "b", "c", "d", "e"], 2);
console.log([...p]);
console.log(p.pageOf("d"));
