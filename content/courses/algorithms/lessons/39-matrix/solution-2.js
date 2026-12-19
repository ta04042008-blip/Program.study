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

console.log(rotate([[1, 2, 3], [4, 5, 6]]));
