function fromArray(values) {
  let head = null;
  // 後ろの値から順に、{ value, next: head } を作って head にしましょう
  return head;
}

function toArray(head) {
  const values = [];
  // head から next をたどって、値を順に values に入れましょう
  return values;
}

console.log(toArray(fromArray([1, 2, 3])));
