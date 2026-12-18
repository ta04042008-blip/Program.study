function find(parent, x) {
  let root = x;
  while (parent[root] !== root) {
    root = parent[root];
  }
  while (parent[x] !== root) {
    const next = parent[x];
    parent[x] = root;
    x = next;
  }
  return root;
}

function union(parent, a, b) {
  const rootA = find(parent, a);
  const rootB = find(parent, b);
  if (rootA === rootB) {
    return false;
  }
  parent[rootA] = rootB;
  return true;
}

function minCost(n, edges) {
  const parent = [];
  for (let i = 0; i < n; i++) {
    parent.push(i);
  }
  let total = 0;
  let count = 0;
  // 選んだ橋の費用を total に足し、選んだ本数を count で数えましょう
  return -1;
}

console.log(minCost(4, [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4], [1, 3, 5]]));
console.log(minCost(4, [[0, 1, 1], [2, 3, 1]]));
