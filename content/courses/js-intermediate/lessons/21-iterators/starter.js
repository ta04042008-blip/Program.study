class Countdown {
  constructor(from) {
    this.from = from;
  }
  [Symbol.iterator]() {
    // 今の数を覚えておく変数を用意して、next() を持つオブジェクトを返しましょう
    return {
      next() {
        return { value: undefined, done: true };
      }
    };
  }
}

console.log([...new Countdown(3)]);
