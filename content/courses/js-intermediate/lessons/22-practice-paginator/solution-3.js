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
}

function createPager(paginator) {
  let current = 1;
  const last = Math.max(1, paginator.pageCount);
  return {
    current() {
      return current;
    },
    items() {
      return paginator.page(current);
    },
    next() {
      if (current < last) {
        current++;
      }
      return current;
    },
    prev() {
      if (current > 1) {
        current--;
      }
      return current;
    }
  };
}

const pager = createPager(new Paginator(["a", "b", "c", "d", "e"], 2));
console.log(pager.next());
console.log(pager.items());
