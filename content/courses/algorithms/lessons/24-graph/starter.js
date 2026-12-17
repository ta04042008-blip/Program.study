function buildGraph(edges) {
  const graph = {};
  for (const edge of edges) {
    const a = edge[0];
    const b = edge[1];
    // a のとなりに b、b のとなりに a を追加しましょう
  }
  return graph;
}

console.log(buildGraph([["A", "B"], ["B", "C"]]));
