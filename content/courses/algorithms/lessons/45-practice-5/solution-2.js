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
  while (head !== null && head.value === value) {
    head = head.next;
  }
  let node = head;
  while (node !== null && node.next !== null) {
    if (node.next.value === value) {
      node.next = node.next.next;
    } else {
      node = node.next;
    }
  }
  return head;
}

console.log(toArray(removeAll(fromArray([1, 2, 1, 3, 1]), 1)));
