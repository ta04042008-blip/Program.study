function buildGraph(edges) {
  const graph = {};
  for (const edge of edges) {
    const a = edge[0];
    const b = edge[1];
    if (graph[a] === undefined) {
      graph[a] = [];
    }
    if (graph[b] === undefined) {
      graph[b] = [];
    }
    graph[a].push(b);
    graph[b].push(a);
  }
  return graph;
}

console.log(buildGraph([["A", "B"], ["B", "C"]]));
