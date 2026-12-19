function rotate(matrix) {
  const result = [];
  if (matrix.length === 0) {
    return result;
  }
  for (let c = 0; c < matrix[0].length; c++) {
    const row = [];
    for (let r = matrix.length - 1; r >= 0; r--) {
      row.push(matrix[r][c]);
    }
    result.push(row);
  }
  return result;
}

function isSame(a, b) {
  if (a.length !== b.length) {
    return false;
  }
  for (let r = 0; r < a.length; r++) {
    if (a[r].length !== b[r].length) {
      return false;
    }
    for (let c = 0; c < a[r].length; c++) {
      if (a[r][c] !== b[r][c]) {
        return false;
      }
    }
  }
  return true;
}

function sameAfterRotation(a, b) {
  let current = a;
  for (let i = 0; i < 4; i++) {
    if (isSame(current, b)) {
      return true;
    }
    current = rotate(current);
  }
  return false;
}

console.log(sameAfterRotation([["#", "."], [".", "."]], [[".", "#"], [".", "."]]));
