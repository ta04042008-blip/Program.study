class Countdown {
  constructor(from) {
    this.from = from;
  }
  [Symbol.iterator]() {
    let current = this.from;
    return {
      next() {
        if (current < 0) {
          return { value: undefined, done: true };
        }
        const value = current;
        current--;
        return { value, done: false };
      }
    };
  }
}

console.log([...new Countdown(3)]);
