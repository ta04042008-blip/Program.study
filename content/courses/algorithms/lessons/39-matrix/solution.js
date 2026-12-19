function transpose(matrix) {
  const result = [];
  if (matrix.length === 0) {
    return result;
  }
  for (let c = 0; c < matrix[0].length; c++) {
    const row = [];
    for (let r = 0; r < matrix.length; r++) {
      row.push(matrix[r][c]);
    }
    result.push(row);
  }
  return result;
}

console.log(transpose([[1, 2, 3], [4, 5, 6]]));
