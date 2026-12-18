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

function countGroups(n, pairs) {
  const parent = [];
  for (let i = 0; i < n; i++) {
    parent.push(i);
  }
  // pairs の組ごとに union し、代表の人数を数えましょう
  return 0;
}

console.log(countGroups(6, [[0, 1], [1, 2], [3, 4]]));
