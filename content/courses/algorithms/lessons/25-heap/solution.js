function swap(heap, i, j) {
  const tmp = heap[i];
  heap[i] = heap[j];
  heap[j] = tmp;
}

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

const heap = [];
heapPush(heap, 5);
heapPush(heap, 3);
heapPush(heap, 8);
heapPush(heap, 1);
console.log(heap);
