function fewestMoves(start, target) {
  const dist = [];
  for (let i = 0; i <= target; i++) {
    dist.push(-1);
  }
  dist[start] = 0;
  const queue = [start];
  let head = 0;
  while (head < queue.length) {
    const now = queue[head];
    head++;
    if (now === target) {
      return dist[now];
    }
    for (const next of [now + 1, now * 2]) {
      if (next <= target && dist[next] === -1) {
        dist[next] = dist[now] + 1;
        queue.push(next);
      }
    }
  }
  return -1;
}

console.log(fewestMoves(1, 10));
