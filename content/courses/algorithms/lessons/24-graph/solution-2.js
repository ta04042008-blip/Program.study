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
  while (queue.length > 0) {
    const now = queue.shift();
    for (const next of graph[now]) {
      if (dist[next] === undefined) {
        dist[next] = dist[now] + 1;
        queue.push(next);
      }
    }
  }
  if (dist[to] === undefined) {
    return -1;
  }
  return dist[to];
}

const graph = buildGraph([["A", "B"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"]]);
console.log(fewestHops(graph, "A", "E"));
