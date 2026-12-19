function insert(root, value) {
  if (root === null) {
    return { value: value, left: null, right: null };
  }
  if (value < root.value) {
    root.left = insert(root.left, value);
  } else if (value > root.value) {
    root.right = insert(root.right, value);
  }
  return root;
}

function inOrder(root) {
  const result = [];
  if (root === null) {
    return result;
  }
  for (const v of inOrder(root.left)) {
    result.push(v);
  }
  result.push(root.value);
  for (const v of inOrder(root.right)) {
    result.push(v);
  }
  return result;
}

let root = null;
for (const v of [8, 3, 10, 1, 6]) {
  root = insert(root, v);
}
console.log(inOrder(root));
