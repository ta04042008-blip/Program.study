function makeCounter(start = 0) {
  let count = start;
  return {
    next() {
      count++;
      return count;
    },
    reset() {
      count = start;
    }
  };
}

const c = makeCounter(10);
console.log(c.next());
console.log(c.next());
