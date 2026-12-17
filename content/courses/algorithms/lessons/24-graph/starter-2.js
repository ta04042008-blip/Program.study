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

function fewestHops(graph, from, to) {
  const dist = {};
  dist[from] = 0;
  const queue = [from];
  // キューから取り出し、となりのうち dist がまだ undefined の頂点に距離を記録しましょう
  return -1;
}

const graph = buildGraph([["A", "B"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"]]);
console.log(fewestHops(graph, "A", "E"));
