function find(parent, x) {
  let root = x;
  while (parent[root] !== root) {
    root = parent[root];
  }
  // x から root までの人の親を root に書きかえましょう
  return root;
}

function union(parent, a, b) {
  // 2 人の代表を find で求めて、つなぎましょう
  return false;
}

const parent = [0, 1, 2, 3, 4, 5];
union(parent, 0, 1);
union(parent, 1, 2);
console.log(find(parent, 0) === find(parent, 2));
