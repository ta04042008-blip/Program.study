function insert(root, value) {
  if (root === null) {
    return { value: value, left: null, right: null };
  }
  // 小さければ左、大きければ右の木に入れましょう（同じ値なら何もしない）
  return root;
}

function contains(root, value) {
  // 根から、小さければ左・大きければ右へ進んで探しましょう
  return false;
}

let root = null;
for (const v of [8, 3, 10, 1, 6]) {
  root = insert(root, v);
}
console.log(contains(root, 6), contains(root, 7));
