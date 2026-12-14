function countSelection(nums) {
  const arr = [];
  for (const n of nums) {
    arr.push(n);
  }
  let comparisons = 0;
  let swaps = 0;
  // arr を選択ソートで並べ替えながら、回数を数えましょう
  return { comparisons: comparisons, swaps: swaps };
}

console.log(countSelection([5, 4, 3, 2, 1]));
