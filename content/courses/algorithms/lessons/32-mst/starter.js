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

function kruskal(n, edges) {
  const parent = [];
  for (let i = 0; i < n; i++) {
    parent.push(i);
  }
  const chosen = [];
  // 安い順に並んだ edges を順に見て、輪にならない橋だけを chosen に入れましょう
  return chosen;
}

const edges = [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4], [1, 3, 5]];
console.log(kruskal(4, edges));
