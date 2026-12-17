function permutations(items) {
  const result = [];
  const current = [];
  const used = [];
  for (let i = 0; i < items.length; i++) {
    used.push(false);
  }

  function build() {
    // 全部並んだら結果に加え、そうでなければ使っていないものを選んで、戻しましょう
  }

  build();
  return result;
}

console.log(permutations(["a", "b", "c"]));
