function swap(heap, i, j) {
  const tmp = heap[i];
  heap[i] = heap[j];
  heap[j] = tmp;
}

function heapPush(heap, value) {
  heap.push(value);
  let i = heap.length - 1;
  // 親より小さいあいだ、親と入れかえて上へ進みましょう
}

const heap = [];
heapPush(heap, 5);
heapPush(heap, 3);
heapPush(heap, 8);
heapPush(heap, 1);
console.log(heap);
