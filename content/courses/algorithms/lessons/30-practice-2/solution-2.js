function swap(heap, i, j) {
  const tmp = heap[i];
  heap[i] = heap[j];
  heap[j] = tmp;
}

// 小さい値が根に来る二分ヒープ（レッスン 25）
function heapPush(heap, value) {
  heap.push(value);
  let i = heap.length - 1;
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (heap[parent] <= heap[i]) {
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
      if (left < heap.length && heap[left] < heap[smallest]) {
        smallest = left;
      }
      if (right < heap.length && heap[right] < heap[smallest]) {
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

function lastStone(stones) {
  const heap = [];
  for (const s of stones) {
    heapPush(heap, -s);
  }
  while (heap.length > 1) {
    const x = -heapPop(heap);
    const y = -heapPop(heap);
    if (x !== y) {
      heapPush(heap, -(x - y));
    }
  }
  if (heap.length === 0) {
    return 0;
  }
  return -heap[0];
}

console.log(lastStone([2, 7, 4, 1, 8, 1]));
