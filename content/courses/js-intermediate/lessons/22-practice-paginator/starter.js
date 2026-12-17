class Paginator {
  constructor(items, pageSize) {
    // pageSize を確かめてから覚えましょう
    this.items = items;
    this.pageSize = pageSize;
  }
  // ゲッター pageCount と、メソッド page(n) を作りましょう
}

const p = new Paginator(["a", "b", "c", "d", "e"], 2);
console.log(p.pageCount);
console.log(p.page(3));
