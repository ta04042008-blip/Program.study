function fromArray(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head };
  }
  return head;
}

function toArray(head) {
  const values = [];
  let node = head;
  while (node !== null) {
    values.push(node.value);
    node = node.next;
  }
  return values;
}

function removeAll(head, value) {
  // 方法を選んで書きましょう
  return head;
}

console.log(toArray(removeAll(fromArray([1, 2, 1, 3, 1]), 1)));
