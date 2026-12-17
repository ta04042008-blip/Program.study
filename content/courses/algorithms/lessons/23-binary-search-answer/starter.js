function lowerBound(sorted, x) {
  let low = 0;
  let high = sorted.length;
  // 真ん中が x 以上なら high = mid、そうでなければ low = mid + 1 と絞りましょう
  return -1;
}

console.log(lowerBound([2, 4, 4, 7, 9], 4));
console.log(lowerBound([2, 4, 4, 7, 9], 5));
