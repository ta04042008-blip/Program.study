function permutations(items) {
  const result = [];
  const current = [];
  const used = [];
  for (let i = 0; i < items.length; i++) {
    used.push(false);
  }

  function build() {
    if (current.length === items.length) {
      result.push(current.slice());
      return;
    }
    for (let i = 0; i < items.length; i++) {
      if (!used[i]) {
        used[i] = true;
        current.push(items[i]);
        build();
        current.pop();
        used[i] = false;
      }
    }
  }

  build();
  return result;
}

console.log(permutations(["a", "b", "c"]));
