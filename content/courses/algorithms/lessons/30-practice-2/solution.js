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

function allConnected(n, bridges) {
  const parent = [];
  for (let i = 0; i < n; i++) {
    parent.push(i);
  }
  let groups = n;
  for (const bridge of bridges) {
    const a = find(parent, bridge[0]);
    const b = find(parent, bridge[1]);
    if (a !== b) {
      parent[a] = b;
      groups--;
    }
  }
  return groups <= 1;
}

console.log(allConnected(4, [[0, 1], [1, 2], [2, 3]]));
console.log(allConnected(4, [[0, 1], [2, 3]]));
