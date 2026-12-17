function swap(heap, i, j) {
  const tmp = heap[i];
  heap[i] = heap[j];
  heap[j] = tmp;
}

// heap の要素は [時間, 駅] の配列。時間（0 番目）の小さいものが根に来る二分ヒープ
function heapPush(heap, item) {
  heap.push(item);
  let i = heap.length - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (heap[parent][0] <= heap[i][0]) {
      break;
    }
    swap(heap, parent, i);
    i = parent;
  }
}

function heapPop(heap) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length > 0) {
    heap[0] = last;
    let i = 0;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;
      if (left < heap.length && heap[left][0] < heap[smallest][0]) {
        smallest = left;
      }
      if (right < heap.length && heap[right][0] < heap[smallest][0]) {
        smallest = right;
      }
      if (smallest === i) {
        break;
      }
      swap(heap, i, smallest);
      i = smallest;
    }
  }
  return top;
}

function buildWeightedGraph(edges) {
  const graph = {};
  for (const edge of edges) {
    const a = edge[0];
    const b = edge[1];
    const time = edge[2];
    if (graph[a] === undefined) {
      graph[a] = [];
    }
    if (graph[b] === undefined) {
      graph[b] = [];
    }
    graph[a].push([b, time]);
    graph[b].push([a, time]);
  }
  return graph;
}

function shortestTime(graph, from, to) {
  const dist = {};
  dist[from] = 0;
  const heap = [];
  heapPush(heap, [0, from]);
  while (heap.length > 0) {
    const item = heapPop(heap);
    const time = item[0];
    const now = item[1];
    if (time > dist[now]) {
      continue;
    }
    if (now === to) {
      return time;
    }
    for (const edge of graph[now]) {
      const next = edge[0];
      const nextTime = time + edge[1];
      if (dist[next] === undefined || nextTime < dist[next]) {
        dist[next] = nextTime;
        heapPush(heap, [nextTime, next]);
      }
    }
  }
  return -1;
}

function shortestRoute(graph, from, to) {
  const dist = {};
  const prev = {};
  dist[from] = 0;
  const heap = [];
  heapPush(heap, [0, from]);
  while (heap.length > 0) {
    const item = heapPop(heap);
    const time = item[0];
    const now = item[1];
    if (time > dist[now]) {
      continue;
    }
    if (now === to) {
      const path = [to];
      while (prev[path[0]] !== undefined) {
        path.unshift(prev[path[0]]);
      }
      return path;
    }
    for (const edge of graph[now]) {
      const next = edge[0];
      const nextTime = time + edge[1];
      if (dist[next] === undefined || nextTime < dist[next]) {
        dist[next] = nextTime;
        prev[next] = now;
        heapPush(heap, [nextTime, next]);
      }
    }
  }
  return null;
}

const graph = buildWeightedGraph([
  ["A", "B", 10],
  ["A", "C", 3],
  ["C", "B", 4],
  ["B", "D", 2],
  ["C", "D", 9]
]);
console.log(shortestRoute(graph, "A", "D"));
