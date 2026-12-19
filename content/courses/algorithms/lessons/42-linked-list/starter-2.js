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

function reverseList(head) {
  let prev = null;
  let node = head;
  // 各ノードの next を、1 つ前のノード（prev）に向けかえましょう
  return head;
}

console.log(toArray(reverseList(fromArray([1, 2, 3]))));
