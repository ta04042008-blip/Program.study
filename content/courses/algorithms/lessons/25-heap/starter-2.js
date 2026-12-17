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

function heapPop(heap) {
  if (heap.length === 0) {
    return undefined;
  }
  const top = heap[0];
  const last = heap.pop();
  if (heap.length === 0) {
    return top;
  }
  heap[0] = last;
  let i = 0;
  while (true) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    let smallest = i;
    // left・right のうち、heap[smallest] より小さい子があれば smallest にしましょう
    // smallest が i のままなら終わり。そうでなければ入れかえて i = smallest
    break;
  }
  return top;
}

const heap = [];
for (const v of [5, 3, 8, 1, 9, 2]) {
  heapPush(heap, v);
}
console.log(heapPop(heap));
console.log(heapPop(heap));
