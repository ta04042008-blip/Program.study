function combinations(items, k) {
  const result = [];
  const current = [];

  function build(start) {
    if (current.length === k) {
      result.push(current.slice());
      return;
    }
    for (let i = start; i < items.length; i++) {
      current.push(items[i]);
      build(i + 1);
      current.pop();
    }
  }

  build(0);
  return result;
}

console.log(combinations(["a", "b", "c", "d"], 2));
