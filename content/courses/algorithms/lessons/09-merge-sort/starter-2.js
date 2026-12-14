function merge(a, b) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) {
      result.push(a[i]);
      i++;
    } else {
      result.push(b[j]);
      j++;
    }
  }
  while (i < a.length) {
    result.push(a[i]);
    i++;
  }
  while (j < b.length) {
    result.push(b[j]);
    j++;
  }
  return result;
}

function mergeSort(nums) {
  if (nums.length <= 1) {
    return nums.slice();
  }
  const mid = Math.floor(nums.length / 2);
  // 前半 nums.slice(0, mid) と後半 nums.slice(mid) をそれぞれ並べ替えて、merge で合わせましょう
  return nums;
}

console.log(mergeSort([5, 2, 9, 1, 7]));
