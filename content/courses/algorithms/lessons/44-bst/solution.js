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

function contains(root, value) {
  let node = root;
  while (node !== null) {
    if (value === node.value) {
      return true;
    }
    if (value < node.value) {
      node = node.left;
    } else {
      node = node.right;
    }
  }
  return false;
}

let root = null;
for (const v of [8, 3, 10, 1, 6]) {
  root = insert(root, v);
}
console.log(contains(root, 6), contains(root, 7));
